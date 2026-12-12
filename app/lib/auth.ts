import { cache } from "react";
import { redirect } from "next/navigation";
import { supabaseServer } from "./supabase/server";

const HOME: Record<string, string> = { admin: "/admin", pengajar: "/portal", siswa: "/murid" };

// cache(): layout dan halaman yang sama-sama memanggil ini dalam satu request hanya mengambil data sekali.
// getClaims(): memeriksa tanda tangan token login. Kalau project Supabase memakai kunci JWT asimetris, ini dilakukan
// lokal tanpa perjalanan ke server Auth; kalau tidak, otomatis jatuh ke pengecekan ke server seperti getUser().
export const currentUser = cache(async () => {
  const sb = await supabaseServer();
  const { data } = await sb.auth.getClaims();
  const id = data?.claims?.sub;
  if (!id) return null;
  const { data: p } = await sb.from("profiles").select("nama,roles").eq("id", id).single();
  return { sb, id, nama: (p?.nama ?? "") as string, roles: (p?.roles ?? []) as string[] };
});

export function homeFor(roles: string[]) {
  const r = ["admin", "pengajar", "siswa"].find((x) => roles.includes(x));
  return r ? HOME[r] : "/login?error=tanpa-role";
}

// Penjaga halaman: belum login -> /login; role salah -> dikembalikan ke halaman role-nya sendiri.
export async function requireRole(role: string) {
  const u = await currentUser();
  if (!u) redirect("/login");
  if (!u.roles.includes(role)) redirect(homeFor(u.roles));
  return u;
}
