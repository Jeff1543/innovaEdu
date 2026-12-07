"use client";
import Link from "next/link";
import { Bell } from "lucide-react";
import { useDropdown } from "./ProfileMenu";

// Lonceng notifikasi: hanya berisi hal yang benar-benar perlu ditindaklanjuti (dihitung dari database di server).
export function NotifBell({ items }: { items: { label: string; href: string }[] }) {
  const { open, setOpen, ref } = useDropdown();
  return (
    <div className="pm pm-top" ref={ref}>
      <button type="button" className="icon-button" aria-label="Notifikasi" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(!open)}>
        <Bell size={19} />
        {items.length > 0 && <span className="notification-dot" />}
      </button>
      {open && (
        <div className="pm-menu" role="menu">
          {items.length === 0 && <p className="pm-empty">Tidak ada notifikasi baru.</p>}
          {items.map((i) => <Link key={i.href} role="menuitem" href={i.href} onClick={() => setOpen(false)}>{i.label}</Link>)}
        </div>
      )}
    </div>
  );
}
