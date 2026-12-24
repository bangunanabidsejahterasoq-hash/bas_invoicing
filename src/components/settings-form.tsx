"use client";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
type Props={initial:any};
export default function SettingsForm({initial}:Props){
 const [company,setCompany]=useState(initial?.company_name||"PT. BANGUNAN ABID SEJAHTERA");
 const [address,setAddress]=useState(initial?.address||"");
 const [phone,setPhone]=useState(initial?.phone||"");
 const [email,setEmail]=useState(initial?.email||"");
 const [signatory,setSignatory]=useState(initial?.signatory_name||"");
 const banks=initial?.bank_accounts||{};
 const [basf,setBasf]=useState(banks.BASF?.account||"031.00100.2652.301");
 const [basa,setBasa]=useState(banks.BASA?.account||"031.00100.2597.307");
 const [basc,setBasc]=useState(banks.BASC?.account||"031.00100.2650.309");
 const [logo,setLogo]=useState(initial?.logo_url||"");
 const [busy,setBusy]=useState(false);const [message,setMessage]=useState("");
 async function upload(file?:File){if(!file)return;setBusy(true);setMessage("");const sb=createClient();const ext=file.name.split(".").pop()?.toLowerCase()||"png";const path=`company/logo-${Date.now()}.${ext}`;const {error}=await sb.storage.from("company-assets").upload(path,file,{upsert:true,contentType:file.type});if(error){setMessage(error.message);setBusy(false);return;}const {data}=sb.storage.from("company-assets").getPublicUrl(path);setLogo(data.publicUrl);setBusy(false);setMessage("Logo berhasil diunggah. Simpan pengaturan untuk menerapkannya.");}
 async function save(e:React.FormEvent){e.preventDefault();setBusy(true);setMessage("");const sb=createClient();const payload={id:1,company_name:company,address,phone,email,signatory_name:signatory,logo_url:logo,bank_accounts:{BASF:{bank:"BANK BRI",account:basf,owner:company},BASA:{bank:"BANK BRI",account:basa,owner:company},BASC:{bank:"BANK BRI",account:basc,owner:company}}};const {error}=await sb.from("company_settings").upsert(payload,{onConflict:"id"});setBusy(false);setMessage(error?error.message:"Pengaturan berhasil disimpan.");}
 return <form className="panel" onSubmit={save}>
  <h2 className="font-bold text-lg mb-4">Identitas Perusahaan</h2>
  <div className="formgrid">
   <div className="field"><label>Nama perusahaan</label><input value={company} onChange={e=>setCompany(e.target.value)} required/></div>
   <div className="field"><label>Penanggung jawab / TTD</label><input value={signatory} onChange={e=>setSignatory(e.target.value)}/></div>
   <div className="field"><label>Telepon</label><input value={phone} onChange={e=>setPhone(e.target.value)}/></div>
   <div className="field"><label>Email</label><input type="email" value={email} onChange={e=>setEmail(e.target.value)}/></div>
   <div className="field col-span-2"><label>Alamat (pisahkan baris dengan Enter)</label><textarea rows={3} value={address} onChange={e=>setAddress(e.target.value)}/></div>
   <div className="field col-span-2"><label>Logo perusahaan</label><input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" onChange={e=>upload(e.target.files?.[0])}/>{logo&&<img src={logo} alt="Logo perusahaan" className="max-h-24 max-w-48 object-contain mt-2"/>}</div>
  </div>
  <h2 className="font-bold text-lg mt-5 mb-3">Rekening Bank BRI</h2>
  <div className="formgrid">
   <div className="field"><label>Rekening BASF</label><input value={basf} onChange={e=>setBasf(e.target.value)}/></div>
   <div className="field"><label>Rekening BASA</label><input value={basa} onChange={e=>setBasa(e.target.value)}/></div>
   <div className="field"><label>Rekening BASC</label><input value={basc} onChange={e=>setBasc(e.target.value)}/></div>
  </div>
  {message&&<p className={message.includes("berhasil")?"text-green-700":"text-red-700"}>{message}</p>}
  <div className="flex justify-end mt-5"><button className="btn" disabled={busy}>{busy?"Memproses...":"Simpan Pengaturan"}</button></div>
 </form>;
}
