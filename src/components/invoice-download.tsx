"use client";
import { useState } from "react";
import { jsPDF } from "jspdf";
import html2canvas from "html2canvas";

export default function InvoiceDownload({ invoice }: { invoice: any; items: any[] }) {
  const [busy, setBusy] = useState(false);

  async function download() {
    const element = document.getElementById("invoice-document");
    if (!element) return;
    setBusy(true);
    try {
      const canvas = await html2canvas(element, {
        scale: 2,
        backgroundColor: "#ffffff",
        useCORS: true,
        windowWidth: element.scrollWidth,
        onclone: (clonedDocument) => {
          clonedDocument.querySelectorAll<HTMLElement>(".no-print").forEach((node) => {
            node.style.display = "none";
          });
        }
      });
      const image = canvas.toDataURL("image/jpeg", 0.96);
      const pdf = new jsPDF("p", "mm", "a4");
      const pageWidth = 210;
      const pageHeight = 297;
      const imageHeight = canvas.height * pageWidth / canvas.width;
      const pageCount = Math.max(1, Math.ceil(imageHeight / pageHeight));

      for (let page = 0; page < pageCount; page++) {
        if (page > 0) pdf.addPage();
        pdf.addImage(image, "JPEG", 0, -(page * pageHeight), pageWidth, imageHeight);
      }

      const safeName = String(invoice.customer_name || "Pelanggan").replace(/[\\/:*?"<>|]/g, "-");
      pdf.save(`Invoice - ${safeName}.pdf`);
    } catch (error) {
      window.alert("PDF gagal dibuat. Coba lagi.");
    } finally {
      setBusy(false);
    }
  }

  return <button className="btn" onClick={download} disabled={busy}>{busy ? "Membuat PDF..." : "Unduh PDF"}</button>;
}
