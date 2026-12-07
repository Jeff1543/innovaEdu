import { notFound } from "next/navigation";
import { requireRole } from "../../../lib/auth";
import { hariIniWIB } from "../../../lib/format";
import { ambilPengaturan } from "../../../lib/pengaturan";
import { BULAN_RE, UUID_RE, gabungBaris, kelasLabel, nomorInvoice, rentangBulan, samaBaris, type Baris } from "../../../lib/invoice";
import { PortalFrame } from "../../_frame";
import Editor from "./editor";

const wib = (iso: string) => new Date(new Date(iso).getTime() + 7 * 3600e3).toISOString().slice(0, 10);

export default async function Page({ params, searchParams }: { params: Promise<{ siswa: string }>; searchParams: Promise<{ bulan?: string }> }) {
  const u = await requireRole("pengajar");
  const { siswa } = await params;
  const { bulan } = await searchParams;
  if (!UUID_RE.test(siswa)) notFound();
  const hari = hariIniWIB();
  const ym = BULAN_RE.test(bulan ?? "") ? bulan! : hari.slice(0, 7);
  const [awal, akhir] = rentangBulan(ym);

  const { data: s } = await u.sb.from("profiles").select("id,nama,level,grade,phone,parent").eq("id", siswa).maybeSingle();
  if (!s) notFound();

  const [{ data: hadir }, { count: belum }, { data: les }, { data: inv }, { data: terakhir }, cfg] = await Promise.all([
    u.sb.from("sesi").select("id,tanggal,mapel,materi").eq("pengajar_id", u.id).eq("siswa_id", siswa).eq("status", "selesai").gte("tanggal", awal).lt("tanggal", akhir).order("tanggal").order("jam_mulai"),
    u.sb.from("sesi").select("id", { count: "exact", head: true }).eq("pengajar_id", u.id).eq("siswa_id", siswa).eq("status", "terjadwal").gte("tanggal", awal).lt("tanggal", akhir).lte("tanggal", hari),
    u.sb.from("les").select("mapel,harga").eq("pengajar_id", u.id).eq("siswa_id", siswa),
    u.sb.from("invoice").select("id,token,status,baris,catatan,dikirim_at").eq("pengajar_id", u.id).eq("siswa_id", siswa).eq("bulan", awal).maybeSingle(),
    u.sb.from("invoice").select("catatan").eq("pengajar_id", u.id).not("catatan", "is", null).order("dibuat", { ascending: false }).limit(1),
    ambilPengaturan(),
  ]);

  const harga = Object.fromEntries(((les ?? []) as any[]).map((l) => [l.mapel, l.harga as number]));
  const tersimpan = ((inv?.baris ?? []) as Baris[]);
  const rows = gabungBaris((hadir ?? []) as any[], harga, tersimpan);
  const catatan: string = inv ? inv.catatan ?? "" : (terakhir?.[0]?.catatan ?? ""); // invoice baru: pakai catatan pembayaran terakhir supaya tidak mengetik ulang
  const dirtyAwal = !inv || !samaBaris(rows, tersimpan);

  return (
    <PortalFrame kembali={{ href: `/portal/invoice?bulan=${ym}`, label: "Murid & Invoice" }} className="iv-editor">
      <Editor
        siswa={{ id: s.id, nama: s.nama, kelas: kelasLabel(s.level, s.grade), parent: s.parent ?? "", phone: s.phone ?? "" }}
        bulan={ym} pengajar={u.nama} kontak={{ nama: cfg.nama, alamat: cfg.alamat, whatsapp: cfg.whatsapp, email: cfg.email }}
        rows={rows} catatan={catatan} belumSelesai={belum ?? 0} dirtyAwal={dirtyAwal}
        invoice={inv ? { id: inv.id, token: inv.token, status: inv.status, nomor: nomorInvoice(inv.id, awal), terbit: inv.dikirim_at ? wib(inv.dikirim_at) : hari } : null}
        hari={hari}
      />
    </PortalFrame>
  );
}
