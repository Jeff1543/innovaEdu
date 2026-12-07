import Link from "next/link";
import { GraduationCap, Settings } from "lucide-react";
import { menuAdmin } from "./_menu";
import { ProfileMenu } from "./ProfileMenu";

export function AdminSidebar({ active }: { active: string }) {
  return (
    <aside className="sidebar">
      <Link href="/admin" className="brand">
        <div className="brand-icon"><GraduationCap size={25} /></div>
        <div><h2>InnovaEdu</h2><span>Learning Management</span></div>
      </Link>
      <div className="sidebar-section">
        <p className="sidebar-label">MENU UTAMA</p>
        <nav className="navigation">
          {menuAdmin.map(([label, Icon, href]) => (
            <Link key={href} href={href} className={`nav-item ${href === active ? "active" : ""}`}>
              <Icon size={19} strokeWidth={1.8} /><span>{label}</span>
            </Link>
          ))}
        </nav>
      </div>
      <div className="sidebar-bottom">
        <Link href="/admin/pengaturan" className={`nav-item ${active === "/admin/pengaturan" ? "active" : ""}`}><Settings size={19} /><span>Pengaturan</span></Link>
        <ProfileMenu variant="sidebar" />
      </div>
    </aside>
  );
}
