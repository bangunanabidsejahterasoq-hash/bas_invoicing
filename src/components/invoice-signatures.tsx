"use client";

import { useState } from "react";

type Props = { createdBy?: string | null; checkedBy?: string | null };

export default function InvoiceSignatures({ createdBy, checkedBy }: Props) {
  const [mode, setMode] = useState<"rizal" | "rizal-ace">("rizal-ace");
  const rizal = createdBy || "Rizal";
  const ace = checkedBy || "Ace";

  return <>
    <div className="signature-picker no-print">
      <label htmlFor="signature-mode">Tanda tangan:</label>
      <select id="signature-mode" value={mode} onChange={(event) => setMode(event.target.value as "rizal" | "rizal-ace")}>
        <option value="rizal">Rizal saja</option>
        <option value="rizal-ace">Rizal dan Ace</option>
      </select>
    </div>
    <div className={`bas-signatures ${mode === "rizal" ? "one-signature" : ""}`}>
      <div>
        <div className="bas-sign-label">Dibuat Oleh:</div>
        <div className="bas-sign-name">{rizal}</div>
      </div>
      {mode === "rizal-ace" && <div>
        <div className="bas-sign-label">Diperiksa Oleh:</div>
        <div className="bas-sign-name">{ace}</div>
      </div>}
    </div>
  </>;
}
