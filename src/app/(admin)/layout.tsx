import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import LogoutButton from "@/components/logout-button";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">PT. BANGUNAN<br />ABID SEJAHTERA</div>
        <nav>
          <Link className="navlink" href="/dashboard">Dashboard</Link>
          <Link className="navlink" href="/invoices">Data Invoice</Link>
          <Link className="navlink" href="/invoices/new">Buat Invoice</Link>
          <Link className="navlink" href="/settings">Pengaturan</Link>
        </nav>
        <div className="mt-8"><LogoutButton /></div>
      </aside>
      <main className="main">{children}</main>
    </div>
  );
}
