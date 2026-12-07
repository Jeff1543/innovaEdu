"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown, ChevronUp, GraduationCap, Globe, LogOut, Settings, UserRound } from "lucide-react";
import { useAdminUser } from "./AdminUser";

export function useDropdown() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const klik = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", klik);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", klik); document.removeEventListener("keydown", esc); };
  }, []);
  return { open, setOpen, ref };
}

export function ProfileMenu({ variant }: { variant: "sidebar" | "topbar" }) {
  const u = useAdminUser();
  const { open, setOpen, ref } = useDropdown();
  const nama = u.nama || "Administrator";
  const peran = u.roles.includes("pengajar") ? "Admin · Pengajar" : "Admin";
  const tutup = () => setOpen(false);
  return (
    <div className={`pm ${variant === "sidebar" ? "pm-side" : "pm-top"}`} ref={ref}>
      <button type="button" className={variant === "sidebar" ? "sidebar-profile" : "topbar-user"} aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(!open)}>
        <div className="avatar admin-avatar">{nama.charAt(0).toUpperCase()}</div>
        <div className="profile-info"><strong>{nama}</strong><span>{peran}</span></div>
        {variant === "sidebar" ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
      </button>
      {open && (
        <div className="pm-menu" role="menu">
          <Link role="menuitem" href="/admin/pengaturan" onClick={tutup}><Settings size={16} />Pengaturan</Link>
          {u.roles.includes("pengajar") && <a role="menuitem" href="/portal"><GraduationCap size={16} />Portal pengajar</a>}
          {u.roles.includes("siswa") && <a role="menuitem" href="/murid"><UserRound size={16} />Portal siswa</a>}
          <a role="menuitem" href="/"><Globe size={16} />Lihat website</a>
          <hr />
          <a role="menuitem" href="/auth/keluar" className="pm-danger"><LogOut size={16} />Keluar</a>
        </div>
      )}
    </div>
  );
}
