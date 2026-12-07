import { labelBulan, rupiah, tglLengkap, totalBaris, type Baris } from "../lib/invoice";

type Edit = { materi: (i: number, v: string) => void; harga: (i: number, v: number) => void; catatan: (v: string) => void };

export type InvoiceDocProps = {
  nomor: string; bulan: string; terbit: string; draf: boolean;
  siswa: string; kelas: string; orangTua?: string | null; pengajar: string;
  rows: Baris[]; catatan: string;
  kontak: { nama: string; alamat: string; whatsapp: string; email: string };
  edit?: Edit; // diisi hanya di halaman periksa invoice (pengajar); halaman orang tua hanya membaca
};

const hari = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString("id-ID", { timeZone: "UTC", weekday: "short", day: "numeric", month: "short" });
const angka = (v: string) => Number(v.replace(/\D/g, "").slice(0, 9) || 0);

// Satu tampilan invoice untuk dua pemakai: editor pengajar (edit diisi) dan link orang tua (hanya baca).
export function InvoiceDoc(p: InvoiceDocProps) {
  const total = totalBaris(p.rows);
  return (
    <article className="iv-paper">
      <header className="iv-head">
        <div><span className="iv-logo">{p.kontak.nama}</span><small>Bimbingan belajar SD &amp; SMP</small></div>
        <div className="iv-title"><h1>Invoice</h1><span>{p.nomor}</span></div>
      </header>

      {p.draf && <p className="iv-draf">Draf. Belum dikirim ke orang tua.</p>}

      <dl className="iv-meta">
        <div><dt>Untuk</dt><dd><b>{p.siswa}</b><br />{p.kelas}{p.orangTua && <><br />Orang tua: {p.orangTua}</>}</dd></div>
        <div><dt>Periode</dt><dd>{labelBulan(p.bulan)}</dd></div>
        <div><dt>Pengajar</dt><dd>{p.pengajar}</dd></div>
        <div><dt>Diterbitkan</dt><dd>{tglLengkap(p.terbit)}</dd></div>
      </dl>

      <table className="iv-table">
        <thead><tr><th>No</th><th>Tanggal</th><th>Mapel</th><th>Materi</th><th className="r">Harga</th></tr></thead>
        <tbody>
          {p.rows.map((r, i) => (
            <tr key={r.sesi_id}>
              <td className="no">{i + 1}</td>
              <td className="tg">{hari(r.tanggal)}</td>
              <td className="mp">{r.mapel}</td>
              <td className="mt">
                {p.edit
                  ? <input value={r.materi} maxLength={200} placeholder="Belajar apa? (mis. pecahan senilai)" aria-label={`Materi ${hari(r.tanggal)}`} onChange={(e) => p.edit!.materi(i, e.target.value)} />
                  : r.materi || <span className="iv-kosong">-</span>}
              </td>
              <td className="r hg">
                {p.edit
                  ? <label><span>Rp</span><input inputMode="numeric" value={String(r.harga)} aria-label={`Harga ${hari(r.tanggal)}`} onChange={(e) => p.edit!.harga(i, angka(e.target.value))} /></label>
                  : rupiah(r.harga)}
              </td>
            </tr>
          ))}
          {p.rows.length === 0 && <tr><td colSpan={5} className="iv-kosong">Belum ada pertemuan yang selesai pada bulan ini.</td></tr>}
        </tbody>
        <tfoot><tr><th colSpan={4}>Total · {p.rows.length} pertemuan</th><td className="r">{rupiah(total)}</td></tr></tfoot>
      </table>

      {(p.edit || p.catatan) && (
        <section className="iv-note">
          <h2>Catatan pembayaran</h2>
          {p.edit
            ? <textarea rows={3} maxLength={500} value={p.catatan} placeholder="mis. Pembayaran ke rekening BCA 123 456 7890 a.n. Nama Pengajar, paling lambat tanggal 5." onChange={(e) => p.edit!.catatan(e.target.value)} />
            : <p>{p.catatan}</p>}
        </section>
      )}

      <footer className="iv-foot">{[p.kontak.nama, p.kontak.alamat, p.kontak.whatsapp, p.kontak.email].filter(Boolean).join(" · ")}</footer>
    </article>
  );
}
