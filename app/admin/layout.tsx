import type { ReactNode } from "react";
import "./theme.css";
import { requireRole } from "../lib/auth";
import { AdminUserProvider } from "./AdminUser";

// Hanya role "admin" yang boleh masuk /admin. Tombol pindah portal & Keluar ada di menu profil (sidebar / pojok kanan atas).
export default async function AdminLayout({ children }: { children: ReactNode }) {
  const u = await requireRole("admin");
  return <div className="at"><AdminUserProvider nama={u.nama} roles={u.roles}>{children}</AdminUserProvider></div>;
}
