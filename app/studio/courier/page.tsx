"use client";
import PageHeader from "@/components/PageHeader";
import { useState } from "react";
import { useWorkspace } from "@/components/useWorkspace";
import ResetButton from "@/components/ResetButton";
import { money, num, statusLabel } from "@/components/i18n";
import { courierRows, createCourierDraft, toCsv } from "@/lib/modules/courier";

export default function CourierPage() {
  const { ws, mutate, lang } = useWorkspace();
  const en = lang === "en";
  const t = (e: string, b: string) => (en ? e : b);

  const [msg, setMsg] = useState("");
  const rows = ws ? courierRows(ws) : [];

  const draft = async (ref: string) => {
    try { await mutate((w) => createCourierDraft(w, ref)); setMsg(t(`Courier draft created for ${ref} (audited).`, `${ref}-এর কুরিয়ার ড্রাফট তৈরি হয়েছে (অডিটে লেখা)।`)); }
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
      <p className="muted small">{t("Booking drafts only. COD = 0 if paid, otherwise order total. Weight: kurti 0.3 kg, tote 0.2 kg per unit.", "শুধু বুকিং ড্রাফট। পরিশোধিত হলে COD = ০, না হলে অর্ডারের মোট। ওজন: প্রতি কুর্তি ০.৩ কেজি, প্রতি টোট ০.২ কেজি।")}</p>
      <p><span className="chip amber">{t("Real courier APIs (Pathao, Steadfast, RedX) — roadmap", "আসল কুরিয়ার API (Pathao, Steadfast, RedX) — রোডম্যাপ")}</span></p>
      {msg && <p className="notice ok">{msg}</p>}
      <div className="card">
        <div className="spread"><h2>{t("Orders", "অর্ডার")}</h2><button className="btn secondary small" disabled={!ws} onClick={exportCsv}>{t("Export CSV (courier drafts)", "CSV এক্সপোর্ট (কুরিয়ার ড্রাফট)")}</button></div>
        <div className="table-wrap"><table>
          <thead><tr><th>Ref</th><th>{t("Zone", "জোন")}</th><th>COD</th><th>{t("Items", "পণ্য")}</th><th>{t("Weight", "ওজন")}</th><th>{t("Status", "অবস্থা")}</th><th><span className="sr-only">{t("Action", "কাজ")}</span></th></tr></thead>
          <tbody>{rows.map((r) => (
            <tr key={r.ref}>
              <td className="nowrap">{r.ref}{r.sample && <span className="chip"> {t("sample", "নমুনা")}</span>}</td><td>{statusLabel(r.zone, lang)}</td><td className="nowrap">{money(r.cod, lang)}</td><td>{r.items}</td><td className="nowrap">{num(r.weightKg, lang)} {t("kg", "কেজি")}</td>
              <td><span className={`chip ${r.fulfillment === "courier_draft" ? "green" : ""}`}>{statusLabel(r.fulfillment, lang)}</span></td>
              <td>{r.fulfillment === "ready" && <button className="btn small" onClick={() => draft(r.ref)}>{t("Create courier draft", "কুরিয়ার ড্রাফট তৈরি")}</button>}</td>
            </tr>))}
            {ws && rows.length === 0 && <tr><td colSpan={7} className="muted">{t("No orders yet.", "এখনো অর্ডার নেই।")}</td></tr>}
          </tbody>
        </table></div>
      </div>
    </div>
  );
}
