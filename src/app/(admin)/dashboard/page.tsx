import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { rupiah } from "@/lib/types";

export default async function Dashboard() {
  const { supabase } = await requireAdmin();
  const [{ data: latest }, { count }, { data: totals }] = await Promise.all([
    supabase.from("invoices").select("id,invoice_number,customer_name,invoice_date,grand_total,status").order("created_at", { ascending: false }).limit(8),
    supabase.from("invoices").select("id", { count: "exact", head: true }),
    supabase.from("invoices").select("grand_total")
  ]);
  const totalValue = (totals || []).reduce((sum, row) => sum + Number(row.grand_total || 0), 0);
  const rows = latest || [];

  return <>
    <div className="topbar">
      <div><p className="muted text-sm">Sistem Manajemen</p><h1 className="text-3xl font-bold">Dashboard</h1></div>
      <Link className="btn" href="/invoices/new">+ Buat Invoice</Link>
    </div>
    <div className="gridstats">
      <div className="panel"><div className="statlabel">Total invoice</div><div className="statvalue">{count ?? 0}</div></div>
      <div className="panel"><div className="statlabel">Total nilai seluruh invoice</div><div className="statvalue text-xl">{rupiah(totalValue)}</div></div>
      <div className="panel"><div className="statlabel">Status sistem</div><div className="statvalue text-xl text-green-700">Terhubung</div></div>
    </div>
    <section className="panel">
      <div className="flex justify-between items-center mb-4"><h2 className="text-lg font-bold">Invoice terbaru</h2><Link href="/invoices" className="text-blue-800 font-bold text-sm">Lihat semua →</Link></div>
      <div className="tablewrap"><table><thead><tr><th>No. Invoice</th><th>Pelanggan</th><th>Tanggal</th><th>Total</th><th>Status</th></tr></thead>
        <tbody>{rows.map(x=><tr key={x.id}><td><Link className="text-blue-800 font-semibold" href={`/invoices/${x.id}`}>{x.invoice_number}</Link></td><td>{x.customer_name}</td><td>{x.invoice_date}</td><td>{rupiah(Number(x.grand_total))}</td><td>{x.status}</td></tr>)}
          {!rows.length&&<tr><td colSpan={5} className="muted">Belum ada data invoice.</td></tr>}</tbody>
      </table></div>
    </section>
  </>;
}
