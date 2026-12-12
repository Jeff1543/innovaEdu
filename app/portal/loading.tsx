import { GraduationCap } from "lucide-react";
import "../beranda.css";
import "./portal.css";
import "./invoice.css";

// Tampil seketika saat pindah halaman di portal pengajar, selagi data diambil di server.
export default function Loading() {
  return (
    <div className="wr">
      <header className="wr-nav"><div className="wr-w"><div className="wr-pill"><span className="wr-logo"><i><GraduationCap size={20} /></i>InnovaEdu</span></div></div></header>
      <main className="wr-w iv-main" aria-busy="true">
        <div className="iv-skel" role="status"><span className="judul" /><span /><span /><span /><b className="sr-only">Memuat…</b></div>
      </main>
    </div>
  );
}
