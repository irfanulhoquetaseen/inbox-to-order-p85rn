"use client";
import PageHeader from "@/components/PageHeader";
import { useState } from "react";
import { useWorkspace } from "@/components/useWorkspace";
import ResetButton from "@/components/ResetButton";
import { money, statusLabel } from "@/components/i18n";
import { PAYMENT_SAMPLES, ingestPayment, markPaid, parsePaymentText } from "@/lib/modules/payment";

const SAMPLE_BN: Record<string, string> = { "bKash · Tk 1,700": "বিকাশ · ৳১,৭০০", "Nagad · Tk 910": "নগদ · ৳৯১০", "bKash · Tk 555 (no match)": "বিকাশ · ৳৫৫৫ (মিল নেই)" };

export default function PaymentsPage() {
  const { ws, mutate, lang } = useWorkspace();
  const en = lang === "en";
  const t = (e: string, b: string) => (en ? e : b);
  const m = (x: number) => money(x, lang);

  const [text, setText] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const preview = text.trim() ? parsePaymentText(text) : null;

  const check = async () => {
    try {
      const r = await mutate((w) => ingestPayment(w, text));
      setText(""); // raw SMS is never stored
      setMsg(r.candidates.length ? { ok: true, text: t(`Possible match: ${r.candidates.join(", ")}. Verify in your app, then mark paid.`, `সম্ভাব্য মিল: ${r.candidates.join(", ")}। আপনার অ্যাপে যাচাই করে তারপর পরিশোধিত চিহ্নিত করুন।`) } : { ok: false, text: t("No unpaid order with this amount.", "এই অঙ্কের কোনো বকেয়া অর্ডার নেই।") });
    } catch (e) { setMsg({ ok: false, text: (e as Error).message }); }
  };
  const pay = async (ref: string, paymentId?: string) => {
    try { await mutate((w) => markPaid(w, ref, paymentId)); setMsg({ ok: true, text: t(`${ref} marked paid (seller action, audited).`, `${ref} পরিশোধিত চিহ্নিত হয়েছে (বিক্রেতার কাজ, অডিটে লেখা)।`) }); }
    catch (e) { setMsg({ ok: false, text: (e as Error).message }); }
  };
  const unpaid = ws?.orders.filter((o) => o.payment !== "paid") ?? [];

  return (
    <div className="container">
      <PageHeader eyebrowEn="Studio · Rules mode" eyebrowBn="স্টুডিও · রুলস মোড" en="Payment Agent" bn="পেমেন্ট এজেন্ট" actions={<ResetButton />} />
      <p className="notice error">{t("Never moves money. Fake SMS text is possible — verify in your bKash/Nagad app before marking paid.", "কখনো টাকা লেনদেন করে না। ভুয়া SMS হতে পারে — পরিশোধিত চিহ্নিত করার আগে আপনার বিকাশ/নগদ অ্যাপে যাচাই করুন।")}</p>
      <div className="grid-2" style={{ marginTop: 12 }}>
        <div className="card">
          <h2>{t("Paste confirmation SMS", "কনফার্মেশন SMS পেস্ট করুন")}</h2>
          <div className="quick">{PAYMENT_SAMPLES.map((s) => <button key={s.label} onClick={() => setText(s.text)}>{en ? s.label : SAMPLE_BN[s.label] ?? s.label}</button>)}</div>
          <textarea rows={4} value={text} maxLength={1000} onChange={(e) => setText(e.target.value)} style={{ width: "100%", boxSizing: "border-box", marginTop: 8 }} aria-label={t("SMS text", "SMS-এর লেখা")} />
          {preview && (
            <p className="small">{t("Provider", "প্রোভাইডার")}: <b>{preview.provider}</b> · {t("Amount", "অঙ্ক")}: <b>{preview.amount !== null ? m(preview.amount) : "—"}</b> · TrxID: {preview.trxMasked} · {t("Sender", "প্রেরক")}: {preview.senderMasked}</p>
          )}
          <button className="btn small" disabled={!ws || !preview || preview.amount === null} onClick={check}>{t("Find matching order", "মিলে যাওয়া অর্ডার খুঁজুন")}</button>
          <p className="small muted">{t("Only masked TrxID and sender are saved; the pasted text is discarded.", "শুধু আংশিক লুকানো TrxID ও প্রেরক সংরক্ষিত হয়; পেস্ট করা লেখা মুছে ফেলা হয়।")}</p>
          {msg && <p className={`notice ${msg.ok ? "ok" : "error"}`}>{msg.text}</p>}
        </div>
        <div className="card">
          <h2>{t("Unpaid orders", "বকেয়া অর্ডার")}</h2>
          <div className="table-wrap"><table>
            <thead><tr><th>Ref</th><th>{t("Total", "মোট")}</th><th>{t("Status", "অবস্থা")}</th><th><span className="sr-only">{t("Action", "কাজ")}</span></th></tr></thead>
            <tbody>{unpaid.map((o) => (
              <tr key={o.ref}>
                <td className="nowrap">{o.ref}{o.sample && <span className="chip"> {t("sample", "নমুনা")}</span>}</td><td className="nowrap">{m(o.total)}</td>
                <td><span className={`chip ${o.payment === "possible_match" ? "blue" : "amber"}`}>{statusLabel(o.payment, lang)}</span>
                  {o.paymentMatch && <div className="small muted">{o.paymentMatch.provider} {o.paymentMatch.trxMasked}</div>}</td>
                <td>{o.payment === "possible_match" && <button className="btn small" onClick={() => pay(o.ref)}>{t("Mark paid", "পরিশোধিত চিহ্নিত করুন")}</button>}</td>
              </tr>))}
              {unpaid.length === 0 && <tr><td colSpan={4} className="muted">{t("All orders paid.", "সব অর্ডার পরিশোধিত।")}</td></tr>}
            </tbody>
          </table></div>
          <h2>{t("Payment records", "পেমেন্ট রেকর্ড")}</h2>
          <div className="table-wrap"><table>
            <thead><tr><th>{t("Provider", "প্রোভাইডার")}</th><th>{t("Amount", "অঙ্ক")}</th><th>TrxID</th><th>{t("Sender", "প্রেরক")}</th><th>{t("Status", "অবস্থা")}</th></tr></thead>
            <tbody>{ws?.payments.slice().reverse().map((p) => (
              <tr key={p.id}><td>{p.provider}</td><td className="nowrap">{m(p.amount)}</td><td>{p.trxMasked}</td><td>{p.senderMasked}</td><td>{statusLabel(p.status, lang)}{p.matchedRef ? ` → ${p.matchedRef}` : ""}</td></tr>))}
            </tbody>
          </table></div>
        </div>
      </div>
    </div>
  );
}
