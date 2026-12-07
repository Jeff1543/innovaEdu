# InnovaEdu

Next.js 16 + Supabase. Satu project utuh (gabungan innovaEdu-auth, innovaEdu-final, innovaEdu-final2).

## Cara menjalankan

1. Install: `npm install`
2. Supabase > SQL Editor: jalankan **`supabase/setup.sql`** (sekali saja).
3. Supabase > Authentication > Users > Add user (centang *Auto Confirm User*) untuk 1 akun admin dan 1 akun siswa.
4. Edit dua email di **`supabase/seed.sql`**, lalu jalankan di SQL Editor (membuat role admin + 4 sesi contoh).
5. Salin `.env.example` jadi **`.env.local`** lalu isi: URL, anon key, service role key dari Supabase > Project Settings > API.
6. Jalankan: `npm run dev` lalu buka http://localhost:3000

## Halaman

| URL | Untuk |
|---|---|
| `/` | Landing (kontak footer diambil dari Pengaturan) |
| `/login` | Masuk (password, atau link email untuk siswa) |
| `/admin/*` | Admin: dashboard, siswa, pengajar, kelas, jadwal, absensi, pembayaran, laporan, akun, pengaturan |
| `/admin/pendaftaran` | Calon siswa dari formulir di landing |
| `/portal` | Pengajar (jadwal, honor, dokumentasi) |
| `/portal/invoice` | Pengajar: rekap murid, harga per murid, invoice bulanan |
| `/invoice/<token>` | Invoice untuk orang tua (tanpa login, dibuka dari link WhatsApp) |
| `/murid` | Siswa |
| `/api/reminders` | Cron pengingat H-1 (header `Authorization: Bearer CRON_SECRET`, tes: `?dry=1`) |

## Database yang sudah terlanjur dijalankan

Kalau `schema.sql`, `update.sql`, dan `update2.sql` sudah pernah dijalankan, cukup jalankan **`supabase/update3.sql`** (tabel pendaftaran), lalu **`supabase/update4.sql`** (rekap murid & invoice). Keduanya aman dijalankan ulang. Jangan jalankan `setup.sql` lagi.

## Catatan

- Salin `.env.example` jadi `.env.local` lalu isi. File env jangan di-commit (sudah ada di `.gitignore`); berisi service role key.
- Pengingat email (Resend) boleh dikosongkan dulu; `RESEND_API_KEY` dan `MAIL_FROM` kosong = email dilewati.
- `supabase/lama/` hanya arsip file SQL terpisah. Cukup pakai `setup.sql`.

## Murid & Invoice

1. Admin menjadwalkan sesi seperti biasa. Setiap pasangan murid + mapel + pengajar otomatis masuk ke rekap pengajar (harga awal Rp 0).
2. Pengajar membuka **Portal pengajar > Murid & Invoice**: isi harga per pertemuan untuk tiap murid (boleh beda-beda), lihat tanggal hadir.
3. Saat menandai pertemuan selesai, pengajar boleh mengisi materi hari itu (opsional, bisa diisi nanti).
4. Akhir bulan: klik **Periksa invoice**, koreksi materi/harga kalau perlu, **Simpan invoice**, lalu **Kirim ke WhatsApp**. Pesan berisi ringkasan dan link invoice; orang tua membuka link tanpa login.

Catatan: kolom `honor` di tabel sesi adalah honor pengajar, bukan harga yang dibayar orang tua. Harga untuk invoice disimpan terpisah (tabel `les`).
