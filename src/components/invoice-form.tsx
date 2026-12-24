"use client";
import { useMemo,useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { BANKS,romanMonth,rupiah } from "@/lib/types";
type Item={item_date:string;item_name:string;quantity:string;unit:string;unit_price:string};
const localToday=()=>{const d=new Date();d.setMinutes(d.getMinutes()-d.getTimezoneOffset());return d.toISOString().slice(0,10);};
const blank=():Item=>({item_date:localToday(),item_name:"",quantity:"1",unit:"pcs",unit_price:"0"});
export default function InvoiceForm(){
 const [date,setDate]=useState(localToday());const [seq,setSeq]=useState("");const [customer,setCustomer]=useState("");const [job,setJob]=useState("");const [po,setPo]=useState("");const [discount,setDiscount]=useState("0");const [deposit,setDeposit]=useState("0");const [bank,setBank]=useState("BASF");const [items,setItems]=useState<Item[]>([blank()]);const [busy,setBusy]=useState(false);const [err,setErr]=useState("");const router=useRouter();
 const subtotal=useMemo(()=>items.reduce((s,x)=>s+(Number(x.quantity)||0)*(Number(x.unit_price)||0),0),[items]);const grand=Math.max(0,subtotal-(Number(discount)||0));const remain=(Number(deposit)||0)-subtotal;
 function update(i:number,k:keyof Item,v:string){setItems(old=>old.map((x,n)=>n===i?{...x,[k]:v}:x));}
 async function save(e:React.FormEvent){e.preventDefault();setBusy(true);setErr("");const sb=createClient();const {data:{user}}=await sb.auth.getUser();if(!user){setErr("Sesi login berakhir.");setBusy(false);return;}
 const d=new Date(date+"T12:00:00");const number=`${String(seq).padStart(2,"0")} / INV / BAS / ${romanMonth(d.getMonth()+1)} / ${d.getFullYear()}`;
 const payload={sequence_no:Number(seq),invoice_number:number,invoice_date:date,customer_name:customer.trim(),job_no:job||null,po_date:po||null,discount:Number(discount)||0,deposit:Number(deposit)||0,bank_code:bank,subtotal,grand_total:grand,status:"issued"};
 const {data:inv,error}=await sb.from("invoices").insert(payload).select("id").single();if(error){setErr(error.message);setBusy(false);return;}
 const valid=items.filter(x=>x.item_name.trim()).map((x,i)=>({invoice_id:inv.id,item_date:x.item_date||null,item_name:x.item_name.trim(),quantity:Number(x.quantity)||0,unit:x.unit,unit_price:Number(x.unit_price)||0,line_total:(Number(x.quantity)||0)*(Number(x.unit_price)||0),sort_order:i+1}));
 if(!valid.length){await sb.from("invoices").delete().eq("id",inv.id);setErr("Tambahkan minimal satu nama barang.");setBusy(false);return;}
 const {error:itemErr}=await sb.from("invoice_items").insert(valid);if(itemErr){await sb.from("invoices").delete().eq("id",inv.id);setErr(itemErr.message);setBusy(false);return;}router.push(`/invoices/${inv.id}`);router.refresh();
 }
 return <form className="panel" onSubmit={save}><h2 className="font-bold text-lg mb-4">Informasi Invoice</h2><div className="formgrid">
 <div className="field"><label>Nomor urut / kelompok</label><input required type="number" min="1" value={seq} onChange={e=>setSeq(e.target.value)}/></div><div className="field"><label>Tanggal invoice</label><input required type="date" value={date} onChange={e=>setDate(e.target.value)}/></div>
 <div className="field"><label>Nama pelanggan</label><input required value={customer} onChange={e=>setCustomer(e.target.value)}/></div><div className="field"><label>Job No.</label><input value={job} onChange={e=>setJob(e.target.value)}/></div>
 <div className="field"><label>Tanggal PO</label><input type="date" value={po} onChange={e=>setPo(e.target.value)}/></div><div className="field"><label>Kode rekening</label><select value={bank} onChange={e=>setBank(e.target.value)}><option>BASF</option><option>BASA</option><option>BASC</option><option>NONE</option></select></div>
 <div className="field"><label>Diskon (Rp)</label><input type="number" min="0" value={discount} onChange={e=>setDiscount(e.target.value)}/></div><div className="field"><label>Deposit saat ini (Rp)</label><input type="number" min="0" value={deposit} onChange={e=>setDeposit(e.target.value)}/></div></div>
 <div className="flex justify-between items-center mt-5 mb-3"><h2 className="font-bold text-lg">Detail Barang</h2><button type="button" className="btn secondary" onClick={()=>setItems(x=>[...x,blank()])}>+ Tambah barang</button></div>
 {items.map((x,i)=><div key={i} className="border rounded-xl p-3 mb-3"><div className="flex justify-between mb-2"><b>Barang {i+1}</b>{items.length>1&&<button type="button" className="text-red-700 text-sm" onClick={()=>setItems(a=>a.filter((_,n)=>n!==i))}>Hapus</button>}</div><div className="formgrid">
 <div className="field"><label>Nama barang</label><input value={x.item_name} onChange={e=>update(i,"item_name",e.target.value)}/></div><div className="field"><label>Tanggal barang</label><input type="date" value={x.item_date} onChange={e=>update(i,"item_date",e.target.value)}/></div>
 <div className="field"><label>Qty</label><input type="number" step="any" min="0" value={x.quantity} onChange={e=>update(i,"quantity",e.target.value)}/></div><div className="field"><label>Satuan</label><input value={x.unit} onChange={e=>update(i,"unit",e.target.value)}/></div>
 <div className="field"><label>Harga satuan (Rp)</label><input type="number" min="0" value={x.unit_price} onChange={e=>update(i,"unit_price",e.target.value)}/></div><div className="field"><label>Total</label><input readOnly value={rupiah((Number(x.quantity)||0)*(Number(x.unit_price)||0))}/></div></div></div>)}
 <div className="max-w-md ml-auto border-t pt-3 space-y-2"><div className="flex justify-between"><span>Subtotal</span><b>{rupiah(subtotal)}</b></div>{Number(deposit)>0&&<><div className="flex justify-between"><span>Deposit</span><b>{rupiah(Number(deposit))}</b></div><div className="flex justify-between"><span>Sisa deposit (deposit − subtotal)</span><b>{rupiah(remain)}</b></div></>}<div className="flex justify-between"><span>Diskon</span><b>{rupiah(Number(discount)||0)}</b></div><div className="flex justify-between text-lg border-t pt-2"><b>Grand Total</b><b>{rupiah(grand)}</b></div></div>
 {err&&<p className="text-red-700 mt-4">{err}</p>}<div className="flex justify-end mt-5"><button className="btn" disabled={busy}>{busy?"Menyimpan...":"Simpan Invoice"}</button></div>
 </form>;
}
