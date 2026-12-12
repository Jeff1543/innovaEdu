import { GraduationCap } from "lucide-react";
import "../beranda.css";
import "../portal/portal.css";
import "../portal/invoice.css";

export default function Loading() {
  return (
    <div className="wr">
      <header className="wr-nav"><div className="wr-w"><div className="wr-pill"><span className="wr-logo"><i><GraduationCap size={20} /></i>InnovaEdu</span></div></div></header>
      <main className="wr-w iv-main" aria-busy="true">
        <div className="iv-skel" role="status"><span className="judul" /><span /><span /><b className="sr-only">Memuat…</b></div>
      </main>
    </div>
  );
}
