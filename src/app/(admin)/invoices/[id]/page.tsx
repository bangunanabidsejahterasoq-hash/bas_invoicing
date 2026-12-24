import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { BANKS, rupiah } from "@/lib/types";
import InvoiceDownload from "@/components/invoice-download";
import InvoiceDeleteButton from "@/components/invoice-delete-button";

export default async function InvoiceDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase } = await requireAdmin();
  const [{ data: inv, error }, { data: settings }] = await Promise.all([
    supabase.from("invoices").select("*,invoice_items(*)").eq("id", id).single(),
    supabase.from("company_settings").select("*").eq("id", 1).maybeSingle()
  ]);
  if (error || !inv) notFound();
  const items = [...(inv.invoice_items || [])].sort((a, b) => a.sort_order - b.sort_order);
  const bank = inv.bank_code === "NONE" ? null : (settings?.bank_accounts?.[inv.bank_code] || BANKS[inv.bank_code]);
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const verificationUrl = `${baseUrl}/verify/${encodeURIComponent(inv.verification_id)}`;

  return <>
    <div className="topbar no-print">
      <div><p className="muted text-sm">Pratinjau dokumen</p><h1 className="text-2xl font-bold">{inv.invoice_number}</h1></div>
      <div className="actions">
        <Link href="/invoices" className="btn secondary">Kembali</Link>
        <Link href={`/invoices/${inv.id}/edit`} className="btn secondary">Edit</Link>
        <InvoiceDeleteButton invoiceId={inv.id} />
        <InvoiceDownload invoice={inv} items={items} />
      </div>
    </div>
    <article id="invoice-document" className="invoice-paper">
      <header className="invoice-head">
        {settings?.logo_url ? <img className="invoice-logo" src={settings.logo_url} alt="Logo BAS" /> : <div className="invoice-logo flex items-center justify-center text-center text-xs font-bold text-slate-500">LOGO BAS</div>}
        <div>
          <div className="invoice-company">{settings?.company_name || "PT. BANGUNAN ABID SEJAHTERA"}</div>
          <div className="text-xs leading-5 mt-2 whitespace-pre-line">{settings?.address || "Jl. Tiga Puluh Waisai, Waigeo Selatan, Raja Ampat\nJl. Jend. Ahmad Yani No. 21 D (Ochang Autosport)"}<br />Telp. {settings?.phone || "0812.4897.5637"} · {settings?.email || "birunisq@gmail.com"}</div>
        </div>
      </header>
      <div className="invoice-meta">
        <div><span>Tanggal</span><span>:</span><b>{inv.invoice_date}</b></div>
        <div><span>No. Invoice</span><span>:</span><b>{inv.invoice_number}</b></div>
        {inv.job_no && <div><span>Job No.</span><span>:</span><b>{inv.job_no}</b></div>}
        {inv.po_date && <div><span>Tanggal PO</span><span>:</span><b>{inv.po_date}</b></div>}
      </div>
      <div className="mb-5"><b>Kepada Yth.</b><div className="font-bold text-lg">{inv.customer_name}</div></div>
      <p className="mb-3">Dengan hormat, berikut rincian barang/tagihan:</p>
      <table className="items">
        <thead><tr><th>No</th><th>Tanggal</th><th>Nama Barang</th><th>Qty</th><th>Harga Satuan</th><th>Jumlah</th></tr></thead>
        <tbody>{items.map((x, i) => <tr key={x.id}><td className="text-center">{i + 1}</td><td>{x.item_date || inv.invoice_date}</td><td>{x.item_name}</td><td className="text-center">{x.quantity} {x.unit}</td><td className="text-right">{rupiah(Number(x.unit_price))}</td><td className="text-right">{rupiah(Number(x.line_total))}</td></tr>)}</tbody>
      </table>
      <div className="totals">
        <div><span>Subtotal</span><b>{rupiah(Number(inv.subtotal))}</b></div>
        {Number(inv.deposit) > 0 && <><div><span>Deposit</span><b>{rupiah(Number(inv.deposit))}</b></div><div><span>Sisa Deposit</span><b>{rupiah(Number(inv.deposit) - Number(inv.subtotal))}</b></div></>}
        <div><span>Diskon</span><b>{rupiah(Number(inv.discount))}</b></div>
        <div className="border-t-2 border-black mt-2 pt-3 text-base"><b>GRAND TOTAL</b><b>{rupiah(Number(inv.grand_total))}</b></div>
      </div>
      {bank && <div className="mt-8 text-sm"><b>Pembayaran:</b><br />{bank.bank || "BANK BRI"} · {bank.account}<br />A/N {bank.owner || settings?.company_name || "PT. BANGUNAN ABID SEJAHTERA"}</div>}
      <div className="signature">
        <div className="text-center"><div className="text-xs mb-16">Hormat kami,</div><b>{settings?.signatory_name || "Rizal"}</b><div className="text-xs">{settings?.company_name || "PT. BANGUNAN ABID SEJAHTERA"}</div></div>
        <div className="text-center"><div className="text-xs mb-2">Verifikasi dokumen</div><div className="border border-slate-300 p-3 text-xs max-w-52 break-all">{inv.verification_id}</div><div className="text-xs mt-2">Dokumen resmi Perusahaan</div><div className="mt-2"><img alt="QR Verifikasi" width="100" height="100" src={`https://quickchart.io/qr?size=200&text=${encodeURIComponent(verificationUrl)}`} /></div></div>
      </div>
    </article>
  </>;
}
