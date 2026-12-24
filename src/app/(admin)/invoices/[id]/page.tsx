import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { BANKS, rupiah } from "@/lib/types";
import InvoiceDownload from "@/components/invoice-download";
import InvoiceDeleteButton from "@/components/invoice-delete-button";
import InvoiceSignatures from "@/components/invoice-signatures";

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
  const bankAccount = bank?.account || "";
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const verificationUrl = `${baseUrl}/verify/${encodeURIComponent(inv.verification_id)}`;
  const subtotal = Number(inv.subtotal || 0);
  const deposit = Number(inv.deposit || 0);
  const discount = Number(inv.discount || 0);
  const grandTotal = Number(inv.grand_total ?? Math.max(0, subtotal - discount));
  const remainingDeposit = deposit - subtotal;
  const companyName = settings?.company_name || "PT. BANGUNAN ABID SEJAHTERA";
  const address = settings?.address || "Jl. Tiga Puluh Waisai, Waigeo Selatan, Raja Ampat\nJl. Jend. Ahmad Yani No. 21 D (Ochang Autosport)";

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

    <div className="invoice-viewport">
      <article id="invoice-document" className="invoice-paper">
        <header className="bas-letterhead">
          {settings?.logo_url ? <img className="bas-logo" src={settings.logo_url} alt="Logo BAS" /> : <div className="bas-logo bas-logo-placeholder">BAS</div>}
          <div className="bas-company">
            <div className="bas-company-name">{companyName}</div>
            <div className="bas-company-address">
              {address.split("\n").map((line: string, i: number) => <div key={i}>{line}</div>)}
              <div>Telp. {settings?.phone || "0812.4897.5637"}</div>
              <div>Email: <a href={`mailto:${settings?.email || "birunisq@gmail.com"}`}>{settings?.email || "birunisq@gmail.com"}</a></div>
            </div>
          </div>
        </header>

        <section className="bas-invoice-meta">
          <div><span>Tanggal</span><b>:</b><strong>{inv.invoice_date}</strong></div>
          <div><span>No. Invoice</span><b>:</b><strong>{inv.invoice_number}</strong></div>
        </section>

        <section className="bas-recipient">
          <div className="bas-recipient-label">Kepada Yth.</div>
          <div className="bas-customer-name">{inv.customer_name}</div>
        </section>

        <h1 className="bas-invoice-title">INVOICE</h1>
        <div className="bas-valid-status">DOKUMEN VALID</div>
        <div className="bas-valid-description">Dokumen terdaftar dalam database perusahaan.</div>

        <section className="bas-intro">
          Berikut adalah tagihan barang yang akan diantarkan ke:<br />
          <strong>{inv.customer_name}</strong>
        </section>

        <section className="bas-based">
          <div className="bas-based-title">Berdasarkan:</div>
          <div><span>Job No.</span><b>:</b><strong>{inv.job_no || "-"}</strong></div>
          <div><span>Tanggal PO</span><b>:</b><strong>{inv.po_date || "-"}</strong></div>
        </section>

        <table className="bas-items">
          <thead><tr><th>NO</th><th>Hari/Tgl</th><th>JENIS BARANG</th><th>JUMLAH BARANG</th><th>HARGA SATUAN</th><th>JUMLAH</th></tr></thead>
          <tbody>
            {items.map((item, i) => <tr key={item.id || i}>
              <td className="bas-center">{i + 1}</td>
              <td className="bas-center">{item.item_date || inv.invoice_date}</td>
              <td>{item.item_name}</td>
              <td className="bas-center">{item.quantity} {item.unit}</td>
              <td className="bas-money">{rupiah(Number(item.unit_price))}</td>
              <td className="bas-money">{rupiah(Number(item.line_total))}</td>
            </tr>)}
            {!items.length && <tr><td colSpan={6} className="bas-center">Tidak ada barang.</td></tr>}
          </tbody>
        </table>

        <section className="bas-financial">
          <div className="bas-bank">
            {bank && bankAccount && <>
              <div className="bas-bank-title">Pembayaran dapat ditransfer melalui rekening:</div>
              <strong>{bank.bank || "BANK BRI"}</strong>
              <strong>{bankAccount}</strong>
              <strong>a/n {bank.owner || companyName}</strong>
            </>}
          </div>
          <div className="bas-summary">
            <div className="bas-summary-row bas-total"><span>Total</span><b>Rp</b><strong>{rupiah(subtotal).replace(/^Rp\s?/, "")}</strong></div>
            <div className="bas-summary-row"><span>Sub Total</span><b>Rp</b><span>{rupiah(subtotal).replace(/^Rp\s?/, "")}</span></div>
            {deposit > 0 && <>
              <div className="bas-summary-row"><span>Deposit</span><b>Rp</b><span>{rupiah(deposit).replace(/^Rp\s?/, "")}</span></div>
              <div className="bas-summary-row"><span>Sisa Deposit</span><b>Rp</b><strong>{rupiah(remainingDeposit).replace(/^Rp\s?/, "")}</strong></div>
            </>}
            <div className="bas-summary-row"><span>Disc</span><b></b><span>{discount > 0 ? rupiah(discount) : "-"}</span></div>
            <div className="bas-summary-row bas-grand-total"><strong>Grand Total</strong><b>Rp</b><strong>{rupiah(grandTotal).replace(/^Rp\s?/, "")}</strong></div>
            <div className="bas-qr-wrap"><img className="bas-qr" src={`https://quickchart.io/qr?size=300&text=${encodeURIComponent(verificationUrl)}`} alt="QR Code Verifikasi Invoice" /></div>
          </div>
          <div className="bas-signatures">
            <div><div className="bas-sign-label">Dibuat Oleh:</div><div className="bas-sign-name">{settings?.created_by || "Rizal"}</div></div>
            <div><div className="bas-sign-label">Diperiksa Oleh:</div><div className="bas-sign-name">{settings?.checked_by || "Ace"}</div></div>
          </div>
        </section>

        <footer className="bas-verification">
          <div className="bas-verification-title">VERIFICATION ID</div>
          <div className="bas-verification-id">{inv.verification_id}</div>
          <div className="bas-document-footer">Dokumen resmi perusahaan</div>
        </footer>
      </article>
    </div>
  </>;
}
