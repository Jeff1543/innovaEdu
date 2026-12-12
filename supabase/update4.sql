-- Jalankan di Supabase > SQL Editor SETELAH update3.sql (aman dijalankan ulang).
-- Rekap murid per pengajar, harga per murid, materi tiap pertemuan, dan invoice bulanan.

-- 1) Materi yang dipelajari di tiap pertemuan (tampil di invoice)
alter table sesi add column if not exists materi text;

-- 2) "Les": satu baris = satu murid belajar satu mapel dengan satu pengajar, lengkap dengan harga per pertemuan.
--    Harga bisa beda tiap murid. Baris dibuat otomatis setiap ada sesi baru (harga awal 0, diisi pengajar).
create table if not exists les (
  id bigint generated always as identity primary key,
  siswa_id uuid not null references profiles(id) on delete cascade,
  pengajar_id uuid not null references profiles(id) on delete cascade,
  mapel text not null,
  harga int not null default 0 check (harga >= 0),
  unique (siswa_id, pengajar_id, mapel)
);
alter table les enable row level security;
drop policy if exists les_admin on les;
create policy les_admin on les for all using (is_admin()) with check (is_admin());
drop policy if exists les_pengajar on les;
create policy les_pengajar on les for select using (pengajar_id = auth.uid());
drop policy if exists les_siswa on les;
create policy les_siswa on les for select using (siswa_id = auth.uid());

create or replace function sesi_buat_les() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into les(siswa_id, pengajar_id, mapel) values (new.siswa_id, new.pengajar_id, new.mapel) on conflict do nothing;
  return new;
end $$;
drop trigger if exists sesi_buat_les on sesi;
create trigger sesi_buat_les after insert on sesi for each row execute function sesi_buat_les();

-- sesi yang sudah ada sebelum update ini
insert into les(siswa_id, pengajar_id, mapel) select distinct siswa_id, pengajar_id, mapel from sesi on conflict do nothing;

-- Pengajar hanya boleh mengubah HARGA les miliknya sendiri (bukan murid/mapel-nya)
create or replace function atur_harga(les_id bigint, nilai int) returns text language plpgsql security definer set search_path = public as $$
begin
  if nilai is null or nilai < 0 then return 'Harga tidak valid'; end if;
  update les set harga = nilai where id = les_id and pengajar_id = auth.uid();
  if not found then return 'Data les tidak ditemukan'; end if;
  return 'ok';
end $$;

-- 3) Pengajar mengisi/ubah materi pertemuan miliknya
create or replace function isi_materi(sid bigint, teks text) returns text language plpgsql security definer set search_path = public as $$
begin
  update sesi set materi = nullif(btrim(teks), '') where id = sid and pengajar_id = auth.uid();
  if not found then return 'Sesi tidak ditemukan'; end if;
  return 'ok';
end $$;

-- "Tandai selesai" sekarang boleh sekalian mengisi materi (opsional)
drop function if exists selesaikan_sesi(bigint);
create or replace function selesaikan_sesi(sid bigint, teks text default null) returns text language plpgsql security definer set search_path = public as $$
begin
  update sesi set status = 'selesai', materi = coalesce(nullif(btrim(teks), ''), materi)
    where id = sid and pengajar_id = auth.uid() and status = 'terjadwal' and tanggal <= (now() at time zone 'Asia/Jakarta')::date;
  if not found then return 'Sesi belum bisa ditandai selesai'; end if;
  return 'ok';
end $$;

-- 4) Invoice bulanan. "baris" menyimpan salinan rincian (tanggal, mapel, materi, harga) supaya invoice yang sudah
--    dikirim tidak berubah diam-diam. Orang tua membuka lewat link berisi token acak (tanpa login).
create table if not exists invoice (
  id bigint generated always as identity primary key,
  token uuid not null unique default gen_random_uuid(),
  siswa_id uuid not null references profiles(id) on delete cascade,
  pengajar_id uuid not null references profiles(id) on delete cascade,
  bulan date not null check (bulan = date_trunc('month', bulan)::date),
  baris jsonb not null default '[]',
  total int not null default 0 check (total >= 0),
  catatan text,
  status text not null default 'draf' check (status in ('draf', 'terkirim')),
  dikirim_at timestamptz,
  dibuat timestamptz not null default now(),
  unique (siswa_id, pengajar_id, bulan)
);
alter table invoice enable row level security;
drop policy if exists inv_admin on invoice;
create policy inv_admin on invoice for all using (is_admin()) with check (is_admin());
drop policy if exists inv_pengajar on invoice;
create policy inv_pengajar on invoice for all
  using (pengajar_id = auth.uid())
  with check (pengajar_id = auth.uid() and exists (select 1 from sesi s where s.pengajar_id = auth.uid() and s.siswa_id = invoice.siswa_id));
drop policy if exists inv_siswa on invoice;
create policy inv_siswa on invoice for select using (siswa_id = auth.uid() and status = 'terkirim');
