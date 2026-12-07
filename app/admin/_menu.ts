import { LayoutDashboard, ClipboardList, Users, GraduationCap, UserCog, BookOpen, CalendarDays, ClipboardCheck, Wallet, ChartNoAxesCombined } from "lucide-react";

// SATU-SATUNYA sumber daftar menu admin (sidebar desktop + menu di HP).
export const menuAdmin = [
  ["Dashboard", LayoutDashboard, "/admin"], ["Data Siswa", Users, "/admin/siswa"], ["Data Pengajar", GraduationCap, "/admin/pengajar"],
  ["Pendaftaran", ClipboardList, "/admin/pendaftaran"], ["Kelas & Program", BookOpen, "/admin/kelas"], ["Jadwal Belajar", CalendarDays, "/admin/jadwal"],
  ["Absensi", ClipboardCheck, "/admin/absensi"], ["Pembayaran", Wallet, "/admin/pembayaran"], ["Laporan", ChartNoAxesCombined, "/admin/laporan"],
  ["Akun & Role", UserCog, "/admin/akun"],
] as const;
