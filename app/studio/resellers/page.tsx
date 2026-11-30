"use client";
import PageHeader from "@/components/PageHeader";
import { useWorkspace } from "@/components/useWorkspace";
import ResetButton from "@/components/ResetButton";
import { RESELLERS, bdt } from "@/lib/domain";
import { resellerLedger } from "@/lib/modules/reseller";

export default function ResellersPage() {
  const { ws } = useWorkspace();
  const ledger = ws ? resellerLedger(ws) : { rows: [], totals: [] };
  return (
    <div className="container">
      <PageHeader eyebrowEn="Studio · Rules mode" eyebrowBn="স্টুডিও · রুলস মোড" en="Reseller Agent" bn="রিসেলার এজেন্ট" actions={<ResetButton />} />
      <p className="muted small">Commission = round(subtotal × rate), fixed when the seller approves the order. Delivery fee is not commissioned.</p>
      <div className="grid-2">
        <div className="card">
          <h2>Codes</h2>
          <div className="table-wrap"><table>
            <thead><tr><th>Code</th><th>Name</th><th>Rate</th></tr></thead>
            <tbody>{RESELLERS.map((r) => <tr key={r.code}><td>{r.code}</td><td>{r.name}</td><td>{Math.round(r.rate * 100)}%</td></tr>)}</tbody>
          </table></div>
          <h2>Totals</h2>
          <div className="table-wrap"><table>
            <thead><tr><th>Code</th><th>Orders</th><th>Subtotal</th><th>Commission</th></tr></thead>
            <tbody>{ledger.totals.map((t) => <tr key={t.code}><td>{t.code}</td><td>{t.orders}</td><td>{bdt(t.subtotal)}</td><td><b>{bdt(t.commission)}</b></td></tr>)}</tbody>
          </table></div>
        </div>
        <div className="card">
          <h2>Ledger</h2>
          <div className="table-wrap"><table>
            <thead><tr><th>Order</th><th>Code</th><th>Subtotal</th><th>Commission</th><th>Payment</th></tr></thead>
            <tbody>{ledger.rows.map((r) => (
              <tr key={r.ref}><td>{r.ref}{r.sample && <span className="chip"> sample</span>}</td><td>{r.code}</td><td>{bdt(r.subtotal)}</td><td>{bdt(r.commission)}</td><td>{r.payment}</td></tr>))}
              {ws && ledger.rows.length === 0 && <tr><td colSpan={5} className="muted">No reseller orders yet.</td></tr>}
            </tbody>
          </table></div>
        </div>
      </div>
    </div>
  );
}
