import type { ReactNode } from "react";
import Link from "next/link";
import { GraduationCap } from "lucide-react";
import "../beranda.css";
import "./portal.css";
import "./invoice.css";

// Kerangka halaman portal pengajar untuk halaman Murid & Invoice (header sama dengan portal utama).
export function PortalFrame({ children, kembali, className = "" }: { children: ReactNode; kembali: { href: string; label: string }; className?: string }) {
  return (
    <div className={`wr ${className}`}>
      <header className="wr-nav"><div className="wr-w"><div className="wr-pill">
        <Link href="/" className="wr-logo"><i><GraduationCap size={20} /></i>InnovaEdu <small className="iv-sub">Portal Pengajar</small></Link>
        <Link href={kembali.href} className="wr-btn sm wh iv-back"><span className="iv-back-pendek">‹ Kembali</span><span className="iv-back-panjang">{kembali.label}</span></Link>
      </div></div></header>
      <main className="wr-w iv-main">{children}</main>
    </div>
  );
}
