"use client";
import { useState, useTransition } from "react";
import { selesaikan } from "../aksi";

// "Tandai selesai" + isian materi yang boleh dikosongkan. Materi dipakai di tabel pertemuan pada invoice.
export function TandaiSelesai({ id }: { id: number }) {
  const [buka, setBuka] = useState(false);
  const [materi, setMateri] = useState("");
  const [err, setErr] = useState("");
  const [pending, start] = useTransition();

  if (!buka) return <button type="button" className="wr-btn sm wh" onClick={() => setBuka(true)}>Tandai selesai</button>;
  return (
    <form className="iv-selesai" onSubmit={(e) => { e.preventDefault(); start(async () => { const r = await selesaikan(id, materi); if (r !== "ok") setErr(r); }); }}>
      <input autoFocus value={materi} maxLength={200} onChange={(e) => setMateri(e.target.value)} placeholder="Belajar apa hari ini? (boleh kosong)" aria-label="Materi yang dipelajari" />
      <button className="wr-btn sm" disabled={pending}>{pending ? "…" : "Selesai"}</button>
      <button type="button" className="iv-link" onClick={() => { setBuka(false); setErr(""); }}>Batal</button>
      {err && <small role="alert" style={{ flexBasis: "100%", color: "#b3341f", fontWeight: 700 }}>{err}</small>}
    </form>
  );
}
