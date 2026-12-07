import Link from "next/link";
import { geserBulan, labelBulan, rupiah, tglPendek } from "../../lib/invoice";
import { HargaInline } from "./HargaInline";

export type MuridLes = { id: string; nama: string; kelas: string; les: { id: number; mapel: string; harga: number }[] };
export type MuridRekap = MuridLes & {
  hadir: { id: number; tanggal: string }[]; belum: number; total: number;
  invoice: { status: string; dikirim: string | null } | null;
};

// Tampilan rekap murid satu bulan. Datanya disiapkan oleh page.tsx.
export function Rekap({ ym, sekarang, baris }: { ym: string; sekarang: string; baris: MuridRekap[] }) {
  const hadirTotal = baris.reduce((a, m) => a + m.hadir.length, 0);
  const tagihan = baris.reduce((a, m) => a + m.total, 0);
  const belumKirim = baris.filter((m) => m.hadir.length && m.invoice?.status !== "terkirim").length;
  return (
    <>
      <h1 className="iv-h1">Murid &amp; Invoice</h1>
      <p className="wr-lead iv-lead">Rekap murid, mapel, harga, dan kehadiran. Di akhir bulan, periksa invoice lalu kirim ke orang tua lewat WhatsApp.</p>

      <nav className="iv-bulan" aria-label="Pilih bulan">
        <Link href={`/portal/invoice?bulan=${geserBulan(ym, -1)}`} aria-label={`Bulan sebelumnya, ${labelBulan(geserBulan(ym, -1))}`}>‹</Link>
        <h2>{labelBulan(ym)}</h2>
        {ym < sekarang ? <Link href={`/portal/invoice?bulan=${geserBulan(ym, 1)}`} aria-label={`Bulan berikutnya, ${labelBulan(geserBulan(ym, 1))}`}>›</Link> : <span aria-hidden="true" />}
      </nav>

      <p className="iv-sum">
        <span><b>{baris.length}</b> murid</span>
        <span><b>{hadirTotal}</b> pertemuan hadir</span>
        <span><b>{rupiah(tagihan)}</b> total tagihan</span>
        <span><b>{belumKirim}</b> invoice belum terkirim</span>
      </p>

      {baris.length === 0 && <p className="iv-kosong-besar">Belum ada murid. Murid muncul di sini setelah admin menjadwalkan pertemuan untuk kamu.</p>}

      <ul className="iv-list">
        {baris.map((m) => (
          <li key={m.id} className="iv-row">
            <div className="iv-who"><b>{m.nama}</b><span>{m.kelas}</span></div>

            <div className="iv-les">
              {m.les.map((l) => (
                <div key={l.id} className="iv-les-item"><span>{l.mapel}</span><HargaInline lesId={l.id} harga={l.harga} /></div>
              ))}
            </div>

            <div className="iv-hadir">
              <p><b>{m.hadir.length}×</b> hadir bulan ini</p>
              {m.hadir.length > 0 && <div className="iv-dates">{m.hadir.map((s) => <span key={s.id}>{tglPendek(s.tanggal)}</span>)}</div>}
              {m.belum > 0 && <small className="iv-warn">{m.belum} pertemuan belum ditandai selesai. <Link href="/portal">Buka jadwal</Link></small>}
            </div>

            <div className="iv-aksi">
              <strong>{rupiah(m.total)}</strong>
              <span className={`pt-pill ${m.invoice?.status === "terkirim" ? "pt-ok" : m.invoice ? "pt-wait" : ""}`}>
                {m.invoice?.status === "terkirim" ? `Terkirim${m.invoice.dikirim ? " " + tglPendek(m.invoice.dikirim) : ""}` : m.invoice ? "Draf" : "Belum dibuat"}
              </span>
              {m.hadir.length > 0
                ? <Link className="wr-btn sm" href={`/portal/invoice/${m.id}?bulan=${ym}`}>{m.invoice?.status === "terkirim" ? "Lihat invoice" : "Periksa invoice"}</Link>
                : <small className="iv-muted">Belum ada pertemuan selesai</small>}
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
