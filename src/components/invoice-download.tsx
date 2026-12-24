"use client";
import { useState } from "react";
import { jsPDF } from "jspdf";
import html2canvas from "html2canvas";
export default function InvoiceDownload({invoice,items}:{invoice:any;items:any[]}){
 const [busy,setBusy]=useState(false);
 async function download(){const el=document.getElementById("invoice-document");if(!el)return;setBusy(true);try{const canvas=await html2canvas(el,{scale:2,backgroundColor:"#ffffff",useCORS:true});const img=canvas.toDataURL("image/jpeg",.96);const pdf=new jsPDF("p","mm","a4");const w=210,h=canvas.height*w/canvas.width;pdf.addImage(img,"JPEG",0,0,w,Math.min(h,297));let left=h-297;while(left>0){pdf.addPage();pdf.addImage(img,"JPEG",0,-(h-left),w,h);left-=297;}const safe=String(invoice.customer_name||"Pelanggan").replace(/[\\/:*?"<>|]/g,"-");pdf.save(`Invoice - ${safe}.pdf`);}catch(e){alert("PDF gagal dibuat. Coba lagi.");}finally{setBusy(false);}}
 return <button className="btn" onClick={download} disabled={busy}>{busy?"Membuat PDF...":"Unduh PDF"}</button>;
}
