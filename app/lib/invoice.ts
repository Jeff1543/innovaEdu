// Fungsi murni untuk rekap & invoice (tanpa akses database, supaya mudah diuji).

export type Baris = { sesi_id: number; tanggal: string; mapel: string; materi: string; harga: number };

export const BULAN_RE = /^\d{4}-(0[1-9]|1[0-2])$/;
export const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const utc = (d: string) => new Date(`${d}T00:00:00Z`);

/** "2026-11" -> "November 2026" */
export const labelBulan = (ym: string) => utc(`${ym}-01`).toLocaleDateString("id-ID", { timeZone: "UTC", month: "long", year: "numeric" });

/** "2026-11" -> ["2026-11-01", "2026-12-01"] (batas atas tidak termasuk) */
export function rentangBulan(ym: string): [string, string] {
  const [y, m] = ym.split("-").map(Number);
  return [`${ym}-01`, new Date(Date.UTC(y, m, 1)).toISOString().slice(0, 10)];
}

/** geser bulan: geserBulan("2026-01", -1) -> "2025-12" */
export function geserBulan(ym: string, n: number) {
  const [y, m] = ym.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1 + n, 1)).toISOString().slice(0, 7);
}

/** "2026-11-03" -> "3 Nov" */
export const tglPendek = (d: string) => utc(d).toLocaleDateString("id-ID", { timeZone: "UTC", day: "numeric", month: "short" });
/** "2026-11-03" -> "Selasa, 3 November 2026" */
export const tglPanjang = (d: string) => utc(d).toLocaleDateString("id-ID", { timeZone: "UTC", weekday: "long", day: "numeric", month: "long", year: "numeric" });
/** "2026-11-03" -> "3 November 2026" */
export const tglLengkap = (d: string) => utc(d).toLocaleDateString("id-ID", { timeZone: "UTC", day: "numeric", month: "long", year: "numeric" });

export const kelasLabel = (level?: string | null, grade?: string | null) => [level, grade].filter(Boolean).join(" · ") || "-";

export const nomorInvoice = (id: number, bulan: string) => `INV-${bulan.slice(2, 4)}${bulan.slice(5, 7)}-${String(id).padStart(4, "0")}`;

export const totalBaris = (rows: { harga: number }[]) => rows.reduce((a, r) => a + (Number(r.harga) || 0), 0);

/** Nomor HP Indonesia -> format wa.me (62…). Mengembalikan "" kalau tidak masuk akal. */
export function nomorWA(raw: string) {
  let d = raw.replace(/\D/g, "");
  if (d.startsWith("0")) d = "62" + d.slice(1);
  else if (d.startsWith("8")) d = "62" + d;
  return /^62\d{8,13}$/.test(d) ? d : "";
}

export const rupiah = (n: number) => "Rp " + new Intl.NumberFormat("id-ID").format(n);

/** Isi pesan WhatsApp. Rincian lengkap ada di link invoice, jadi pesannya sengaja singkat. */
export function pesanWA(p: { orangTua?: string | null; siswa: string; bulan: string; pertemuan: number; total: number; link: string; pengajar: string; bimbel: string }) {
  return [
    `Halo Bapak/Ibu${p.orangTua ? " " + p.orangTua : ""},`,
    "",
    `Ini tagihan les ${p.siswa} untuk bulan ${labelBulan(p.bulan)} dari ${p.bimbel}: ${p.pertemuan} pertemuan, total ${rupiah(p.total)}.`,
    "",
    `Rincian tanggal dan materi belajarnya ada di sini:`,
    p.link,
    "",
    "Kalau ada yang kurang sesuai, kabari saya ya. Terima kasih.",
    p.pengajar,
  ].join("\n");
}

type Live = { id: number; tanggal: string; mapel: string; materi: string | null };

/**
 * Susun baris invoice dari pertemuan yang benar-benar sudah selesai (sumber kebenaran),
 * lalu pakai isian yang sudah tersimpan (materi/harga yang diedit pengajar) kalau ada.
 * Pertemuan baru otomatis ikut; pertemuan yang tidak lagi selesai otomatis hilang.
 */
export function gabungBaris(live: Live[], harga: Record<string, number>, tersimpan: Baris[] = []): Baris[] {
  const simpan = new Map(tersimpan.map((b) => [b.sesi_id, b]));
  return live.map((s) => {
    const lama = simpan.get(s.id);
    return { sesi_id: s.id, tanggal: s.tanggal, mapel: s.mapel, materi: lama?.materi ?? s.materi ?? "", harga: lama ? lama.harga : harga[s.mapel] ?? 0 };
  });
}

export const samaBaris = (a: Baris[], b: Baris[]) =>
  a.length === b.length && a.every((x, i) => x.sesi_id === b[i].sesi_id && x.materi === b[i].materi && x.harga === b[i].harga);
