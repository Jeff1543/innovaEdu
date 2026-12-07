"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { rupiah } from "../../lib/invoice";
import { aturHarga } from "./aksi";

// Harga per pertemuan untuk satu mapel murid. Klik untuk mengubah.
export function HargaInline({ lesId, harga }: { lesId: number; harga: number }) {
  const router = useRouter();
  const [edit, setEdit] = useState(false);
  const [v, setV] = useState("");
  const [err, setErr] = useState("");
  const [pending, start] = useTransition();

  const simpan = () => start(async () => {
    const r = await aturHarga(lesId, Number(v || 0));
    if (r !== "ok") return setErr(r);
    setErr(""); setEdit(false); router.refresh();
  });

  if (!edit)
    return (
      <button type="button" className={`iv-harga${harga ? "" : " kosong"}`} onClick={() => { setV(harga ? String(harga) : ""); setEdit(true); }}>
        {harga ? <>{rupiah(harga)}<small>/ pertemuan</small></> : "Isi harga"}
      </button>
    );
  return (
    <form className="iv-harga-edit" onSubmit={(e) => { e.preventDefault(); simpan(); }}>
      <label><span>Rp</span><input autoFocus inputMode="numeric" aria-label="Harga per pertemuan" value={v} onChange={(e) => setV(e.target.value.replace(/\D/g, "").slice(0, 9))} /></label>
      <button className="wr-btn sm" disabled={pending}>{pending ? "…" : "Simpan"}</button>
      <button type="button" className="iv-link" onClick={() => { setEdit(false); setErr(""); }}>Batal</button>
      {err && <small role="alert">{err}</small>}
    </form>
  );
}
