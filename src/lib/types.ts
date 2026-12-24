export type InvoiceItem = {
  id?: string; item_date: string | null; item_name: string;
  quantity: number; unit: string; unit_price: number; line_total: number; sort_order: number;
};
export type Invoice = {
  id: string; sequence_no: number | null; invoice_number: string; verification_id: string;
  invoice_date: string; customer_name: string; job_no: string | null; po_date: string | null;
  discount: number; deposit: number; bank_code: string; subtotal: number; grand_total: number;
  status: string; created_at?: string; invoice_items?: InvoiceItem[];
};
export const BANKS: Record<string, { bank: string; account: string; owner: string }> = {
  BASF: { bank: "BANK BRI", account: "031.00100.2652.301", owner: "PT. BANGUNAN ABID SEJAHTERA" },
  BASA: { bank: "BANK BRI", account: "031.00100.2597.307", owner: "PT. BANGUNAN ABID SEJAHTERA" },
  BASC: { bank: "BANK BRI", account: "031.00100.2650.309", owner: "PT. BANGUNAN ABID SEJAHTERA" }
};
export const rupiah = (n: number) => new Intl.NumberFormat("id-ID", {
  style: "currency", currency: "IDR", maximumFractionDigits: 0
}).format(Number(n || 0));
export const romanMonth = (month: number) => ["I","II","III","IV","V","VI","VII","VIII","IX","X","XI","XII"][month - 1];
