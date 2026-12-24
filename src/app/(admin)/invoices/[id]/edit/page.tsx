import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import InvoiceEditForm from "@/components/invoice-edit-form";
export default async function EditInvoicePage({params}:{params:Promise<{id:string}>}) {
  const {id}=await params;const {supabase}=await requireAdmin();
  const {data:invoice,error}=await supabase.from("invoices").select("*,invoice_items(*)").eq("id",id).single();
  if(error||!invoice)notFound();
  const items=[...(invoice.invoice_items||[])].sort((a,b)=>a.sort_order-b.sort_order);
  return <><div className="topbar"><div><p className="muted text-sm">Perbarui dokumen</p><h1 className="text-2xl font-bold">Edit Invoice</h1></div><Link href={`/invoices/${id}`} className="btn secondary">Batal</Link></div><InvoiceEditForm invoice={invoice} initialItems={items}/></>;
}
