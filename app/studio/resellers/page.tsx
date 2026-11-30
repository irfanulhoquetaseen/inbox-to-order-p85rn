"use client";
import PageHeader from "@/components/PageHeader";
import { useWorkspace } from "@/components/useWorkspace";
import ResetButton from "@/components/ResetButton";
import { RESELLERS } from "@/lib/domain";
import { money, num, statusLabel } from "@/components/i18n";
import { resellerLedger } from "@/lib/modules/reseller";

export default function ResellersPage() {
  const { ws, lang } = useWorkspace();
  const en = lang === "en";
  const t = (e: string, b: string) => (en ? e : b);
  const m = (x: number) => money(x, lang);

  const ledger = ws ? resellerLedger(ws) : { rows: [], totals: [] };
  return (
    <div className="container">
      <PageHeader eyebrowEn="Studio · Rules mode" eyebrowBn="স্টুডিও · রুলস মোড" en="Reseller Agent" bn="রিসেলার এজেন্ট" actions={<ResetButton />} />
      <p className="muted small">{t("Commission = round(subtotal × rate), fixed when the seller approves the order. Delivery fee is not commissioned.", "কমিশন = round(সাবটোটাল × হার), বিক্রেতা অর্ডার অনুমোদন দিলে ঠিক হয়। ডেলিভারি চার্জে কমিশন নেই।")}</p>
      <div className="grid-2">
        <div className="card">
          <h2>{t("Codes", "কোড")}</h2>
          <div className="table-wrap"><table>
            <thead><tr><th>{t("Code", "কোড")}</th><th>{t("Name", "নাম")}</th><th>{t("Rate", "হার")}</th></tr></thead>
            <tbody>{RESELLERS.map((r) => <tr key={r.code}><td>{r.code}</td><td>{r.name}</td><td>{num(Math.round(r.rate * 100), lang)}%</td></tr>)}</tbody>
          </table></div>
          <h2>{t("Totals", "মোট হিসাব")}</h2>
          <div className="table-wrap"><table>
            <thead><tr><th>{t("Code", "কোড")}</th><th>{t("Orders", "অর্ডার")}</th><th>{t("Subtotal", "সাবটোটাল")}</th><th>{t("Commission", "কমিশন")}</th></tr></thead>
            <tbody>{ledger.totals.map((x) => <tr key={x.code}><td>{x.code}</td><td>{num(x.orders, lang)}</td><td className="nowrap">{m(x.subtotal)}</td><td className="nowrap"><b>{m(x.commission)}</b></td></tr>)}</tbody>
          </table></div>
        </div>
        <div className="card">
          <h2>{t("Ledger", "খতিয়ান")}</h2>
          <div className="table-wrap"><table>
            <thead><tr><th>{t("Order", "অর্ডার")}</th><th>{t("Code", "কোড")}</th><th>{t("Subtotal", "সাবটোটাল")}</th><th>{t("Commission", "কমিশন")}</th><th>{t("Payment", "পেমেন্ট")}</th></tr></thead>
            <tbody>{ledger.rows.map((r) => (
              <tr key={r.ref}><td className="nowrap">{r.ref}{r.sample && <span className="chip"> {t("sample", "নমুনা")}</span>}</td><td>{r.code}</td><td className="nowrap">{m(r.subtotal)}</td><td className="nowrap">{m(r.commission)}</td><td>{statusLabel(r.payment, lang)}</td></tr>))}
              {ws && ledger.rows.length === 0 && <tr><td colSpan={5} className="muted">{t("No reseller orders yet.", "এখনো রিসেলার অর্ডার নেই।")}</td></tr>}
            </tbody>
          </table></div>
        </div>
      </div>
    </div>
  );
}
