import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { rupiah } from "@/lib/types";
export default async function InvoiceList({searchParams}:{searchParams:Promise<{q?:string}>}){
 const {q=""}=await searchParams;const {supabase}=await requireAdmin();
 let query=supabase.from("invoices").select("id,invoice_number,customer_name,invoice_date,grand_total,status").order("invoice_date",{ascending:false}).limit(200);
 if(q) query=query.or(`invoice_number.ilike.%${q}%,customer_name.ilike.%${q}%`);
 const {data,error}=await query;
 return <><div className="topbar"><div><p className="muted text-sm">Arsip perusahaan</p><h1 className="text-3xl font-bold">Data Invoice</h1></div><Link className="btn" href="/invoices/new">+ Buat Invoice</Link></div>
 <form className="panel mb-4 flex gap-2"><input name="q" defaultValue={q} placeholder="Cari nomor invoice / pelanggan" className="border rounded-lg px-3 py-2 flex-1"/><button className="btn">Cari</button></form>
 <section className="panel"><div className="tablewrap"><table><thead><tr><th>No. Invoice</th><th>Pelanggan</th><th>Tanggal</th><th>Total</th><th>Status</th><th></th></tr></thead><tbody>{data?.map(x=><tr key={x.id}><td className="font-semibold">{x.invoice_number}</td><td>{x.customer_name}</td><td>{x.invoice_date}</td><td>{rupiah(Number(x.grand_total))}</td><td>{x.status}</td><td><Link className="text-blue-800 font-bold" href={`/invoices/${x.id}`}>Buka</Link></td></tr>)}{!data?.length&&<tr><td colSpan={6} className="muted">{error?.message||"Data tidak ditemukan."}</td></tr>}</tbody></table></div></section></>;
}
