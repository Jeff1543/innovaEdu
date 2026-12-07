"use client";
import { createContext, useContext, type ReactNode } from "react";

// Nama & role admin yang sedang login (diisi dari layout server), dipakai menu profil di sidebar/topbar.
type U = { nama: string; roles: string[] };
const Ctx = createContext<U>({ nama: "", roles: ["admin"] });
export const AdminUserProvider = ({ nama, roles, children }: U & { children: ReactNode }) => <Ctx.Provider value={{ nama, roles }}>{children}</Ctx.Provider>;
export const useAdminUser = () => useContext(Ctx);
