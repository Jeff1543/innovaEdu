import type { Metadata } from "next";
import { notFound } from "next/navigation";
import "../../beranda.css";
import "../../portal/invoice.css";
import { InvoiceDoc } from "../../_components/InvoiceDoc";
import { UUID_RE, kelasLabel, nomorInvoice, type Baris } from "../../lib/invoice";
import { ambilPengaturanPublik } from "../../lib/pengaturan";
import { supabaseAdmin } from "../../lib/supabase/admin";
import { CetakButton } from "./CetakButton";

// Halaman untuk orang tua: dibuka lewat link berisi token acak (tanpa login). Tidak boleh diindeks mesin pencari.
export const metadata: Metadata = { title: "Invoice les", robots: { index: false, follow: false }, referrer: "no-referrer" };

const wib = (iso: string) => new Date(new Date(iso).getTime() + 7 * 3600e3).toISOString().slice(0, 10);

export default async function Page({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (!UUID_RE.test(token)) notFound();
  const { data: inv } = await supabaseAdmin().from("invoice")
    .select("id,bulan,baris,catatan,status,dikirim_at,dibuat,siswa:profiles!invoice_siswa_id_fkey(nama,level,grade,parent),pengajar:profiles!invoice_pengajar_id_fkey(nama)")
    .eq("token", token).maybeSingle<any>();
  if (!inv) notFound();
  const cfg = await ambilPengaturanPublik();

  return (
    <div className="wr iv-public">
      <div className="iv-publicwrap">
        <InvoiceDoc
          nomor={nomorInvoice(inv.id, inv.bulan)} bulan={String(inv.bulan).slice(0, 7)} terbit={wib(inv.dikirim_at ?? inv.dibuat)} draf={inv.status !== "terkirim"}
          siswa={inv.siswa?.nama ?? "-"} kelas={kelasLabel(inv.siswa?.level, inv.siswa?.grade)} orangTua={inv.siswa?.parent} pengajar={inv.pengajar?.nama ?? "-"}
          rows={(inv.baris ?? []) as Baris[]} catatan={inv.catatan ?? ""} kontak={{ nama: cfg.nama, alamat: cfg.alamat, whatsapp: cfg.whatsapp, email: cfg.email }}
        />
        <p className="iv-noprint iv-publicbar"><CetakButton /></p>
      </div>
    </div>
  );
}
