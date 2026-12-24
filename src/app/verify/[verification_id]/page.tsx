import { createClient } from "@/lib/supabase/server";
import { rupiah } from "@/lib/types";

export default async function VerifyPage({ params }: { params: Promise<{ verification_id: string }> }) {
  const { verification_id } = await params;
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("verify_invoice", { p_verification_id: verification_id }).maybeSingle();
  const invoice: any = !error ? data : null;

  if (!invoice) return (
    <main className="verifybox">
      <div className="text-red-700 font-bold tracking-widest">HASIL PEMERIKSAAN</div>
      <h1 className="text-3xl font-bold text-red-700 my-3">DOKUMEN TIDAK VALID</h1>
      <p>Verification ID tidak ditemukan dalam database perusahaan.</p>
      <p className="muted text-sm mt-6">PT. BANGUNAN ABID SEJAHTERA</p>
    </main>
  );

  return (
    <main className="verifybox">
      <div className="text-green-700 font-bold tracking-widest text-sm">HASIL PEMERIKSAAN DATABASE</div>
      <h1 className="text-3xl font-bold text-green-700 my-3">DOKUMEN VALID</h1>
      <p>Verification ID terdaftar dalam database PT. BANGUNAN ABID SEJAHTERA.</p>
      <hr className="my-5" />
      <div className="space-y-3 text-sm">
        <div className="flex justify-between gap-4"><span className="muted">No. Invoice</span><b>{invoice.invoice_number}</b></div>
        <div className="flex justify-between"><span className="muted">Tanggal</span><b>{invoice.invoice_date}</b></div>
        <div className="flex justify-between"><span className="muted">Pelanggan</span><b>{invoice.customer_name}</b></div>
        <div className="flex justify-between"><span className="muted">Job No.</span><b>{invoice.job_no || "-"}</b></div>
        <div className="break-all"><span className="muted">Verification ID</span><p className="font-bold">{invoice.verification_id}</p></div>
      </div>
      <section className="bg-slate-50 border rounded-xl p-4 mt-6">
        <h2 className="font-bold mb-3">Rincian Tagihan</h2>
        <div className="flex justify-between py-1"><span>Subtotal</span><b>{rupiah(Number(invoice.subtotal))}</b></div>
        {Number(invoice.deposit) > 0 && <>
          <div className="flex justify-between py-1"><span>Deposit</span><b>{rupiah(Number(invoice.deposit))}</b></div>
          <div className="flex justify-between py-1"><span>Sisa Deposit</span><b>{rupiah(Number(invoice.deposit) - Number(invoice.subtotal))}</b></div>
        </>}
        <div className="flex justify-between py-1"><span>Diskon</span><b>{rupiah(Number(invoice.discount))}</b></div>
        <div className="flex justify-between border-t mt-3 pt-3 text-lg"><b>GRAND TOTAL</b><b className="text-green-700">{rupiah(Number(invoice.grand_total))}</b></div>
      </section>
      <p className="muted text-xs mt-6">Status valid menunjukkan Verification ID ditemukan dalam database perusahaan.</p>
      <b className="text-sm">PT. BANGUNAN ABID SEJAHTERA</b>
    </main>
  );
}
