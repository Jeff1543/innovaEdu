"use server";
import { revalidatePath } from "next/cache";
import { currentUser } from "../../lib/auth";
import { BULAN_RE, UUID_RE, rentangBulan, totalBaris, type Baris } from "../../lib/invoice";

async function guru() {
  const u = await currentUser();
  return u && u.roles.includes("pengajar") ? u : null;
}

// Harga per pertemuan untuk satu les (satu murid + satu mapel). Dicek lagi di database: hanya les milik pengajar sendiri.
export async function aturHarga(lesId: number, harga: number) {
  const u = await guru();
  if (!u) return "Belum login";
  const n = Math.round(Number(harga));
  if (!Number.isFinite(n) || n < 0 || n > 100_000_000) return "Harga tidak valid";
  const { data, error } = await u.sb.rpc("atur_harga", { les_id: lesId, nilai: n });
  revalidatePath("/portal/invoice");
  return error ? error.message : (data as string);
}

export type HasilSimpan = { ok: true; id: number; token: string; status: "draf" | "terkirim" } | { ok: false; error: string };

// Simpan invoice satu murid untuk satu bulan. Tanggal & mapel selalu diambil dari database (bukan dari browser);
// yang boleh diubah pengajar hanya materi, harga tiap baris, dan catatan.
export async function simpanInvoice(input: { siswaId: string; bulan: string; baris: { sesi_id: number; materi: string; harga: number }[]; catatan: string }): Promise<HasilSimpan> {
  const u = await guru();
  if (!u) return { ok: false, error: "Belum login" };
  if (!UUID_RE.test(input.siswaId) || !BULAN_RE.test(input.bulan)) return { ok: false, error: "Data tidak valid" };
  const [awal, akhir] = rentangBulan(input.bulan);
  const ids = (input.baris ?? []).map((b) => Number(b.sesi_id)).filter(Number.isInteger);
  if (!ids.length || ids.length > 100) return { ok: false, error: "Belum ada pertemuan yang bisa ditagihkan." };

  const { data: sesi } = await u.sb.from("sesi").select("id,tanggal,mapel,materi")
    .in("id", ids).eq("pengajar_id", u.id).eq("siswa_id", input.siswaId).eq("status", "selesai").gte("tanggal", awal).lt("tanggal", akhir);
  const db = new Map<number, any>(((sesi ?? []) as any[]).map((s) => [s.id, s]));

  const baris: Baris[] = [];
  const materiBaru: [number, string][] = [];
  for (const b of input.baris) {
    const s = db.get(Number(b.sesi_id));
    if (!s) continue;
    const harga = Math.round(Number(b.harga));
    if (!Number.isFinite(harga) || harga < 0 || harga > 100_000_000) return { ok: false, error: "Ada harga yang tidak valid." };
    const materi = String(b.materi ?? "").trim().slice(0, 200);
    baris.push({ sesi_id: s.id, tanggal: s.tanggal, mapel: s.mapel, materi, harga });
    if (materi !== (s.materi ?? "")) materiBaru.push([s.id, materi]);
  }
  if (!baris.length) return { ok: false, error: "Pertemuan tidak ditemukan." };
  baris.sort((a, b) => a.tanggal.localeCompare(b.tanggal) || a.sesi_id - b.sesi_id);

  for (const [id, teks] of materiBaru) await u.sb.rpc("isi_materi", { sid: id, teks }); // materi ikut tersimpan di pertemuannya

  const catatan = String(input.catatan ?? "").trim().slice(0, 500) || null;
  const { data, error } = await u.sb.from("invoice")
    .upsert({ siswa_id: input.siswaId, pengajar_id: u.id, bulan: awal, baris, total: totalBaris(baris), catatan }, { onConflict: "siswa_id,pengajar_id,bulan" })
    .select("id,token,status").single();
  if (error || !data) return { ok: false, error: error?.message ?? "Gagal menyimpan invoice" };
  revalidatePath("/portal/invoice");
  return { ok: true, id: data.id, token: data.token, status: data.status };
}

export async function tandaiTerkirim(id: number) {
  const u = await guru();
  if (!u) return "Belum login";
  const { error } = await u.sb.from("invoice").update({ status: "terkirim", dikirim_at: new Date().toISOString() }).eq("id", id).eq("pengajar_id", u.id);
  revalidatePath("/portal/invoice");
  return error ? error.message : "ok";
}
