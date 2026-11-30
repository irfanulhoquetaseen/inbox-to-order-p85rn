"use client";
import PageHeader from "@/components/PageHeader";
import { useState } from "react";
import { useWorkspace } from "@/components/useWorkspace";
import ResetButton from "@/components/ResetButton";
import { bdt } from "@/lib/domain";
import { courierRows, createCourierDraft, toCsv } from "@/lib/modules/courier";

export default function CourierPage() {
  const { ws, mutate } = useWorkspace();
  const [msg, setMsg] = useState("");
  const rows = ws ? courierRows(ws) : [];

  const draft = async (ref: string) => {
    try { await mutate((w) => createCourierDraft(w, ref)); setMsg(`Courier draft created for ${ref} (audited).`); }
    catch (e) { setMsg((e as Error).message); }
  };
  const exportCsv = () => {
    const blob = new Blob([toCsv(rows.filter((r) => r.fulfillment === "courier_draft"))], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "courier-drafts.csv"; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="container">
      <PageHeader eyebrowEn="Studio · Rules mode" eyebrowBn="স্টুডিও · রুলস মোড" en="Courier Agent" bn="কুরিয়ার এজেন্ট" actions={<ResetButton />} />
      <p className="muted small">Booking drafts only. COD = 0 if paid, otherwise order total. Weight: kurti 0.3 kg, tote 0.2 kg per unit.</p>
      <p><span className="chip amber">Real courier APIs (Pathao, Steadfast, RedX) — roadmap</span></p>
      {msg && <p className="notice ok">{msg}</p>}
      <div className="card">
        <div className="spread"><h2>Orders</h2><button className="btn secondary small" disabled={!ws} onClick={exportCsv}>Export CSV (courier drafts)</button></div>
        <div className="table-wrap"><table>
          <thead><tr><th>Ref</th><th>Zone</th><th>COD</th><th>Items</th><th>Weight</th><th>Status</th><th></th></tr></thead>
          <tbody>{rows.map((r) => (
            <tr key={r.ref}>
              <td>{r.ref}{r.sample && <span className="chip"> sample</span>}</td><td>{r.zone}</td><td>{bdt(r.cod)}</td><td>{r.items}</td><td>{r.weightKg} kg</td>
              <td><span className={`chip ${r.fulfillment === "courier_draft" ? "green" : ""}`}>{r.fulfillment}</span></td>
              <td>{r.fulfillment === "ready" && <button className="btn small" onClick={() => draft(r.ref)}>Create courier draft</button>}</td>
            </tr>))}
            {ws && rows.length === 0 && <tr><td colSpan={7} className="muted">No orders yet.</td></tr>}
          </tbody>
        </table></div>
      </div>
    </div>
  );
}
