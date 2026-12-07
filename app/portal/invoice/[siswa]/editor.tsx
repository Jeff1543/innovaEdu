"use client";
import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { InvoiceDoc } from "../../../_components/InvoiceDoc";
import { labelBulan, nomorInvoice, nomorWA, pesanWA, totalBaris, type Baris } from "../../../lib/invoice";
import { simpanInvoice, tandaiTerkirim } from "../aksi";

type Props = {
  siswa: { id: string; nama: string; kelas: string; parent: string; phone: string };
  bulan: string; pengajar: string; hari: string;
  kontak: { nama: string; alamat: string; whatsapp: string; email: string };
  rows: Baris[]; catatan: string; belumSelesai: number; dirtyAwal: boolean;
  invoice: { id: number; token: string; status: string; nomor: string; terbit: string } | null;
};

export default function Editor(p: Props) {
  const [rows, setRows] = useState(p.rows);
  const [catatan, setCatatan] = useState(p.catatan);
  const [phone, setPhone] = useState(p.siswa.phone);
  const [inv, setInv] = useState(p.invoice);
  const [dirty, setDirty] = useState(p.dirtyAwal);
  const [msg, setMsg] = useState("");
  const [origin, setOrigin] = useState("");
  const [pending, start] = useTransition();
  useEffect(() => setOrigin(location.origin), []);

  const total = totalBaris(rows);
  const nomor = nomorWA(phone);
  const link = inv && origin ? `${origin}/invoice/${inv.token}` : "";
  const nomorInv = inv ? nomorInvoice(inv.id, `${p.bulan}-01`) : "Belum bernomor";
  const terkirim = inv?.status === "terkirim";

  const ubah = <T,>(set: (v: T) => void) => (v: T) => { set(v); setDirty(true); setMsg(""); };
  const setMateri = (i: number, v: string) => ubah(setRows)(rows.map((r, j) => (j === i ? { ...r, materi: v } : r)));
  const setHarga = (i: number, v: number) => ubah(setRows)(rows.map((r, j) => (j === i ? { ...r, harga: v } : r)));

  const simpan = () => start(async () => {
    const r = await simpanInvoice({ siswaId: p.siswa.id, bulan: p.bulan, baris: rows.map(({ sesi_id, materi, harga }) => ({ sesi_id, materi, harga })), catatan });
    if (!r.ok) return setMsg(r.error);
    setInv({ id: r.id, token: r.token, status: r.status, nomor: "", terbit: p.hari });
    setDirty(false); setMsg("Tersimpan.");
  });

  const wa = inv && link && nomor
    ? `https://wa.me/${nomor}?text=${encodeURIComponent(pesanWA({ orangTua: p.siswa.parent, siswa: p.siswa.nama, bulan: p.bulan, pertemuan: rows.length, total, link, pengajar: p.pengajar, bimbel: p.kontak.nama }))}`
    : "";
  const alasan = dirty ? "" : !inv ? "" : total === 0 ? "Total masih Rp 0. Isi harga dulu." : !nomor ? "Isi nomor WhatsApp yang valid dulu." : "";

  async function kirim() {
    if (!inv) return;
    const r = await tandaiTerkirim(inv.id);
    if (r === "ok") { setInv({ ...inv, status: "terkirim" }); setMsg("Ditandai terkirim."); } else setMsg(r);
  }
  async function salin() {
    try { await navigator.clipboard.writeText(link); setMsg("Link disalin."); } catch { setMsg("Tidak bisa menyalin. Salin dari tombol Lihat tampilan orang tua."); }
  }

  return (
    <>
      <span className="wr-tag">Periksa invoice</span>
      <h1 className="iv-h1">{p.siswa.nama}</h1>
      <p className="wr-lead iv-lead">{labelBulan(p.bulan)}. Periksa tanggal, materi, dan harga di bawah. Kalau sudah benar, simpan lalu kirim ke WhatsApp.</p>

      <div className="iv-editgrid">
        <div className="iv-side">
          <p className="iv-status">
            <span className={`pt-pill ${terkirim ? "pt-ok" : "pt-wait"}`}>{terkirim ? "Terkirim" : "Draf"}</span>
            {dirty && <small>Ada perubahan yang belum disimpan</small>}
          </p>
          {p.belumSelesai > 0 && <p className="iv-warn box">{p.belumSelesai} pertemuan bulan ini belum ditandai selesai, jadi belum masuk invoice. <Link href="/portal">Buka jadwal</Link></p>}
          <label className="iv-field">Nomor WhatsApp tujuan
            <input inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="0812 3456 7890" />
            <small>{phone && !nomor ? "Nomor belum valid." : p.siswa.phone ? "Dari Data Siswa. Bisa diganti di sini." : "Nomor belum ada di Data Siswa. Isi di sini."}</small>
          </label>
        </div>

        <div className="iv-paperwrap">
          <InvoiceDoc
            nomor={nomorInv} bulan={p.bulan} terbit={p.invoice?.terbit ?? p.hari} draf={!terkirim}
            siswa={p.siswa.nama} kelas={p.siswa.kelas} orangTua={p.siswa.parent} pengajar={p.pengajar}
            rows={rows} catatan={catatan} kontak={p.kontak}
            edit={{ materi: setMateri, harga: setHarga, catatan: ubah(setCatatan) }}
          />
        </div>

        <div className="iv-actions">
          {dirty
            ? <button type="button" className="wr-btn" onClick={simpan} disabled={pending || rows.length === 0}>{pending ? "Menyimpan…" : "Simpan invoice"}</button>
            : wa && !alasan
              ? <a className="wr-btn" href={wa} target="_blank" rel="noopener noreferrer" onClick={kirim}>{terkirim ? "Kirim ulang ke WhatsApp" : "Kirim ke WhatsApp"}</a>
              : <button type="button" className="wr-btn" disabled>Kirim ke WhatsApp</button>}
          {!dirty && inv && (
            <div className="iv-sec">
              <button type="button" className="wr-btn sm wh" onClick={salin}>Salin link</button>
              <a className="wr-btn sm wh" href={link} target="_blank" rel="noopener noreferrer">Lihat tampilan orang tua</a>
            </div>
          )}
          {(msg || alasan) && <small role="status" className="iv-msg">{msg || alasan}</small>}
        </div>
      </div>
    </>
  );
}
