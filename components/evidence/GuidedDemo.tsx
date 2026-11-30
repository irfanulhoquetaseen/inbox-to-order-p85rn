"use client";
import { useState } from "react";
import { useWorkspace } from "@/components/useWorkspace";
import { runBuyerTurn, approveDraftAction } from "@/lib/agents/client";
import { issueText } from "@/lib/agents/order";
import type { Draft, Workspace } from "@/lib/domain";
import { num, statusLabel } from "@/components/i18n";

const CONV = "c-messenger";

interface Step { n: number; title: [string, string]; text?: string; kind: "reset" | "buyer" | "approve"; expected: [string, string] }

const STEPS: Step[] = [
  { n: 0, title: ["Reset", "রিসেট"], kind: "reset", expected: ["Fixture stock: BLACK-M 1, BLACK-L 0, NAVY-L 2. Empty chats, sample history orders only.", "শুরুর স্টক: BLACK-M ১, BLACK-L ০, NAVY-L ২। চ্যাট খালি, শুধু নমুনা ইতিহাসের অর্ডার।"] },
  { n: 1, title: ["Buyer asks price, stock, delivery", "ক্রেতা দাম, স্টক, ডেলিভারি জানতে চান"], kind: "buyer", text: "apu কালো M আছে? outside Dhaka delivery koto?", expected: ["Reply: BDT 790, stock 1, shipping outside Dhaka BDT 120. Stock unchanged.", "উত্তর: ৳৭৯০, স্টক ১, ঢাকার বাইরে ডেলিভারি ৳১২০। স্টক অপরিবর্তিত।"] },
  { n: 2, title: ["Buyer wants two", "ক্রেতা দুটি চান"], kind: "buyer", text: "কালো M দুইটা দেন", expected: ["2 requested, only 1 available. Draft blocked; seller confirm disabled.", "চাওয়া ২টি, আছে মাত্র ১টি। ড্রাফট আটকে আছে; বিক্রেতার কনফার্ম বন্ধ।"] },
  { n: 3, title: ["Buyer splits sizes", "ক্রেতা দুই সাইজ নেন"], kind: "buyer", text: "একটা M, একটা L হবে", expected: ["Same draft, two lines. BLACK-L unavailable; NAVY-L offered as alternative.", "একই ড্রাফট, দুটি লাইন। BLACK-L নেই; বিকল্প হিসেবে NAVY-L দেখানো হয়।"] },
  { n: 4, title: ["Buyer accepts alternative", "ক্রেতা বিকল্প নেন"], kind: "buyer", text: "ঠিক আছে, L নেভি দিন", expected: ["Draft: BLACK-M ×1 + NAVY-L ×1, total BDT 1,700 (1,580 + 120 shipping).", "ড্রাফট: BLACK-M ×১ + NAVY-L ×১, মোট ৳১,৭০০ (১,৫৮০ + ১২০ ডেলিভারি)।"] },
  { n: 5, title: ["Seller approves latest draft", "বিক্রেতা সর্বশেষ ড্রাফট অনুমোদন দেন"], kind: "approve", expected: ["Order created with a ref. Stock BLACK-M 0, NAVY-L 1.", "রেফারেন্সসহ অর্ডার তৈরি। স্টক BLACK-M ০, NAVY-L ১।"] },
  { n: 6, title: ["Approve the same revision again", "একই রিভিশন আবার অনুমোদন"], kind: "approve", expected: ["Same order ref returned (duplicate). No further stock change.", "একই অর্ডার রেফারেন্স ফেরত (ডুপ্লিকেট)। স্টকে আর কোনো পরিবর্তন নেই।"] },
];

function latestDraft(ws: Workspace | null): Draft | undefined {
  if (!ws) return undefined;
  const ds = ws.drafts.filter((d) => d.conversationId === CONV);
  ds.sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1));
  return ds[0];
}

export default function GuidedDemo() {
  const { ws, mutate, reset, lang } = useWorkspace();
  const en = lang === "en";
  const t = (e: string, b: string) => (en ? e : b);
  const n = (x: number) => num(x, lang);
  const L = en ? 0 : 1;
  const [busy, setBusy] = useState<number | null>(null);
  const [log, setLog] = useState<Record<number, string>>({});
  const [approvedDraft, setApprovedDraft] = useState<{ id: string; revision: number } | null>(null);

  const note = (n: number, s: string) => setLog((l) => ({ ...l, [n]: s }));

  async function run(step: Step) {
    setBusy(step.n);
    try {
      if (step.kind === "reset") {
        await reset();
        setApprovedDraft(null);
        setLog({ 0: t("Workspace reset to fixture.", "ওয়ার্কস্পেস শুরুর ডেটায় ফেরত গেছে।") });
      } else if (step.kind === "buyer" && step.text) {
        const r = await runBuyerTurn(mutate, CONV, step.text);
        note(step.n, `${t("Sent. Mode", "পাঠানো হয়েছে। মোড")}: ${r.mode === "live" ? "Live AI" : statusLabel("rules", lang)}.`);
      } else if (step.n === 5) {
        const pending = ws?.drafts.filter((d) => d.conversationId === CONV && d.status !== "confirmed")
          .sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1))[0];
        if (!pending) { note(5, t("No unconfirmed draft for c-messenger. Run steps 1–4 first.", "c-messenger-এ কনফার্ম না হওয়া কোনো ড্রাফট নেই। আগে ধাপ ১–৪ চালান।")); return; }
        const r = await approveDraftAction(mutate, pending.id, pending.revision);
        setApprovedDraft({ id: pending.id, revision: pending.revision });
        note(5, r.ok ? t(`Approved draft rev ${pending.revision} → order ${r.order?.ref ?? "?"}${r.duplicate ? " (duplicate)" : ""}.`, `ড্রাফট রিভিশন ${n(pending.revision)} অনুমোদিত → অর্ডার ${r.order?.ref ?? "?"}${r.duplicate ? " (ডুপ্লিকেট)" : ""}।`) : `${t("Not approved", "অনুমোদন হয়নি")}: ${r.reason ?? t("unknown reason", "অজানা কারণ")}`);
      } else {
        const target = approvedDraft ?? (() => { const d = latestDraft(ws); return d ? { id: d.id, revision: d.revision } : null; })();
        if (!target) { note(6, t("No draft to re-approve. Run step 5 first.", "আবার অনুমোদনের মতো ড্রাফট নেই। আগে ধাপ ৫ চালান।")); return; }
        const r = await approveDraftAction(mutate, target.id, target.revision);
        note(6, r.ok ? t(`Re-approved rev ${target.revision} → order ${r.order?.ref ?? "?"}${r.duplicate ? " (duplicate: same ref, no stock change)" : ""}.`, `রিভিশন ${n(target.revision)} আবার অনুমোদিত → অর্ডার ${r.order?.ref ?? "?"}${r.duplicate ? " (ডুপ্লিকেট: একই রেফ, স্টক অপরিবর্তিত)" : ""}।`) : `${t("Not approved", "অনুমোদন হয়নি")}: ${r.reason ?? t("unknown reason", "অজানা কারণ")}`);
      }
    } catch (e) {
      note(step.n, `${t("Error", "ত্রুটি")}: ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setBusy(null);
    }
  }

  const conv = ws?.conversations.find((c) => c.id === CONV);
  const lastAssistant = conv ? [...conv.messages].reverse().find((m) => m.role === "assistant") : undefined;
  const draft = latestDraft(ws);
  const liveOrders = ws ? ws.orders.filter((o) => !o.sample) : [];

  return (
    <div className="grid-2">
      <div className="grid">
        {STEPS.map((s) => (
          <div className={`card demo-step${log[s.n] ? " done" : ""}`} key={s.n}>
            <span className="n" aria-hidden="true">{n(s.n)}</span>
            <div style={{ minWidth: 0 }}>
            <div className="spread">
              <strong>{s.title[L]}</strong>
              <button className={`btn small ${s.kind === "reset" ? "danger" : s.kind === "approve" ? "secondary" : ""}`} disabled={!ws || busy !== null} onClick={() => run(s)}>
                {busy === s.n ? t("Running…", "চলছে…") : s.kind === "reset" ? t("Reset", "রিসেট") : s.kind === "approve" ? t("Approve", "অনুমোদন") : t("Send", "পাঠান")}
              </button>
            </div>
            {s.text ? <p lang="bn" style={{ margin: "6px 0", fontSize: 17, fontWeight: 500 }}>“{s.text}”</p> : null}
            <p className="small" style={{ marginBottom: 8 }}><span className="muted">{t("Expected", "প্রত্যাশিত")}:</span> {s.expected[L]}</p>
            {log[s.n] ? <p className="small notice ok" role="status" style={{ margin: 0 }}>{log[s.n]}</p> : null}
            </div>
          </div>
        ))}
      </div>
      <div>
        <div className="card" style={{ position: "sticky", top: 72 }}>
          <h2 style={{ marginTop: 0 }}>{t("Observed state", "দেখা অবস্থা")}</h2>
          {!ws ? <p className="muted">{t("Loading workspace…", "ওয়ার্কস্পেস লোড হচ্ছে…")}</p> : (
            <>
              <h3>{t("Last assistant reply", "সহকারীর শেষ উত্তর")}</h3>
              {lastAssistant ? (
                <div className="bubble assistant" style={{ maxWidth: "100%" }}>
                  {lastAssistant.text}
                  <div className="meta"><span className="chip">{statusLabel(lastAssistant.mode, lang)}</span>{lastAssistant.kbRefs.map((k) => <span key={k} className="chip blue">{k}</span>)}</div>
                </div>
              ) : <p className="muted small">{t("No assistant reply yet.", "এখনো সহকারীর উত্তর নেই।")}</p>}
              <h3>{t("Stock", "স্টক")}</h3>
              <div className="row">
                {["BLACK-M", "BLACK-L", "NAVY-L"].map((id) => {
                  const n = ws.stock[id] ?? 0;
                  return <span key={id} className={`chip ${n === 0 ? "red" : n === 1 ? "amber" : "green"}`}>{id}: {num(n, lang)}</span>;
                })}
              </div>
              <h3>{t("Draft", "ড্রাফট")} (c-messenger)</h3>
              {draft ? (
                <div className="small">
                  <div className="row"><span className="chip blue">{t("rev", "রিভিশন")} {n(draft.revision)}</span><span className="chip">{statusLabel(draft.status, lang)}</span></div>
                  <ul>{draft.lines.map((l, i) => <li key={i}>{l.variantId} ×{n(l.qty)}{l.issue ? ` — ${issueText(lang, l)}` : ""}{l.alternatives?.length ? ` (${t("alt", "বিকল্প")}: ${l.alternatives.join(", ")})` : ""}</li>)}</ul>
                </div>
              ) : <p className="muted small">{t("No draft yet.", "এখনো ড্রাফট নেই।")}</p>}
              <h3>{t("Orders", "অর্ডার")}</h3>
              <p className="small">{en ? `${liveOrders.length} demo order(s) created (plus ${ws.orders.length - liveOrders.length} sample history).` : `${n(liveOrders.length)}টি ডেমো অর্ডার তৈরি (সাথে ${n(ws.orders.length - liveOrders.length)}টি নমুনা ইতিহাস)।`}
                {liveOrders.length ? ` ${t("Latest", "সর্বশেষ")}: ${liveOrders[liveOrders.length - 1].ref}` : ""}</p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
