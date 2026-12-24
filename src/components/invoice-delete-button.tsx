"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function InvoiceDeleteButton({ invoiceId }: { invoiceId: string }) {
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  async function remove() {
    if (!window.confirm("Hapus invoice ini beserta seluruh detail barangnya? Tindakan ini tidak dapat dibatalkan.")) return;
    setBusy(true);
    const { error } = await createClient().from("invoices").delete().eq("id", invoiceId);
    if (error) { window.alert(error.message); setBusy(false); return; }
    router.replace("/invoices");
    router.refresh();
  }
  return <button type="button" className="btn danger" onClick={remove} disabled={busy}>{busy ? "Menghapus..." : "Hapus"}</button>;
}
