import { requireRole } from "../../lib/auth";
import { hariIniWIB } from "../../lib/format";
import { BULAN_RE, kelasLabel, rentangBulan } from "../../lib/invoice";
import { PortalFrame } from "../_frame";
import { Rekap, type MuridLes } from "./Rekap";

const wib = (iso: string) => new Date(new Date(iso).getTime() + 7 * 3600e3).toISOString().slice(0, 10);

export default async function Page({ searchParams }: { searchParams: Promise<{ bulan?: string }> }) {
  const u = await requireRole("pengajar");
  const { bulan } = await searchParams;
  const sekarang = hariIniWIB().slice(0, 7);
  const ym = BULAN_RE.test(bulan ?? "") ? bulan! : sekarang;
  const [awal, akhir] = rentangBulan(ym);

  const [{ data: lesData }, { data: sesiData }, { data: invData }] = await Promise.all([
    u.sb.from("les").select("id,mapel,harga,siswa_id,siswa:profiles!les_siswa_id_fkey(nama,level,grade)").eq("pengajar_id", u.id),
    u.sb.from("sesi").select("id,siswa_id,mapel,tanggal,status").eq("pengajar_id", u.id).gte("tanggal", awal).lt("tanggal", akhir).neq("status", "dibatalkan").order("tanggal"),
    u.sb.from("invoice").select("id,siswa_id,status,total,dikirim_at").eq("pengajar_id", u.id).eq("bulan", awal),
  ]);
  const les: any[] = lesData ?? [], sesi: any[] = sesiData ?? [], inv: any[] = invData ?? [];
  const hari = hariIniWIB();

  const murid = new Map<string, MuridLes>();
  for (const l of les) {
    const m: MuridLes = murid.get(l.siswa_id) ?? { id: l.siswa_id, nama: l.siswa?.nama ?? "-", kelas: kelasLabel(l.siswa?.level, l.siswa?.grade), les: [] };
    m.les.push({ id: l.id, mapel: l.mapel, harga: l.harga });
    murid.set(l.siswa_id, m);
  }

  const baris = [...murid.values()].sort((a, b) => a.nama.localeCompare(b.nama)).map((m) => {
    const hadir = sesi.filter((s) => s.siswa_id === m.id && s.status === "selesai");
    const harga = new Map(m.les.map((l) => [l.mapel, l.harga]));
    return {
      ...m, hadir,
      belum: sesi.filter((s) => s.siswa_id === m.id && s.status === "terjadwal" && s.tanggal <= hari).length,
      total: hadir.reduce((a, s) => a + (harga.get(s.mapel) ?? 0), 0),
      invoice: inv.find((i) => i.siswa_id === m.id) as { status: string; dikirim_at: string | null } | undefined,
    };
  });

  return (
    <PortalFrame kembali={{ href: "/portal", label: "Kembali ke portal" }}>
      <Rekap ym={ym} sekarang={sekarang} baris={baris.map((m) => ({ ...m, invoice: m.invoice ? { status: m.invoice.status, dikirim: m.invoice.dikirim_at ? wib(m.invoice.dikirim_at) : null } : null }))} />
    </PortalFrame>
  );
}
