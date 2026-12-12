import { AdminSidebar } from "./_sidebar";

// Kerangka sementara saat pindah halaman admin: sidebar tetap tampil, isi halaman menyusul.
export default function Loading() {
  return (
    <main className="dashboard-layout">
      <AdminSidebar active="" />
      <section className="main-content">
        <div className="page-container" aria-busy="true">
          <div className="admin-skel" role="status"><span className="judul" /><span /><span /><span /><b className="sr-only">Memuat…</b></div>
        </div>
      </section>
    </main>
  );
}
