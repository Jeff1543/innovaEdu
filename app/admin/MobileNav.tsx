"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Settings, X } from "lucide-react";
import { menuAdmin } from "./_menu";

// Di layar kecil sidebar disembunyikan, jadi menu dibuka lewat tombol ini.
export function MobileNav() {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  const tutup = () => setOpen(false);
  return (
    <div className="mobile-brand">
      <button type="button" className="icon-button" aria-label="Buka menu" onClick={() => setOpen(true)}><Menu size={22} /></button>
      <strong>InnovaEdu</strong>
      {open && (
        <div className="drawer" onClick={tutup}>
          <nav className="drawer-panel" aria-label="Menu admin" onClick={(e) => e.stopPropagation()}>
            <div className="drawer-head"><strong>InnovaEdu</strong><button type="button" className="modal-close" aria-label="Tutup menu" onClick={tutup}><X size={18} /></button></div>
            <div className="navigation">
              {menuAdmin.map(([label, Icon, href]) => (
                <Link key={href} href={href} onClick={tutup} className={`nav-item ${href === path ? "active" : ""}`}><Icon size={19} strokeWidth={1.8} /><span>{label}</span></Link>
              ))}
              <Link href="/admin/pengaturan" onClick={tutup} className={`nav-item ${path === "/admin/pengaturan" ? "active" : ""}`}><Settings size={19} /><span>Pengaturan</span></Link>
            </div>
          </nav>
        </div>
      )}
    </div>
  );
}
