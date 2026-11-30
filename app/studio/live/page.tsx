"use client";
import PageHeader from "@/components/PageHeader";
import { useMemo, useState } from "react";
import { useWorkspace } from "@/components/useWorkspace";
import ResetButton from "@/components/ResetButton";
import { variantLabel } from "@/lib/domain";
import { num } from "@/components/i18n";
import { LIVE_SAMPLES, MAX_COMMENT, draftLiveClaim, projectQueue, type QueuedComment } from "@/lib/modules/liveSale";

const CHIP: Record<string, [string, string, string]> = {
  draft_claim: ["green", "Draft claim", "ড্রাফট ক্লেইম"], waitlist: ["amber", "Waitlist", "অপেক্ষা তালিকা"], unclear: ["red", "Unclear", "অস্পষ্ট"],
  question: ["blue", "Question", "প্রশ্ন"], other: ["", "Other", "অন্যান্য"],
};

export default function LivePage() {
  const { ws, mutate, lang } = useWorkspace();
  const [queue, setQueue] = useState<QueuedComment[]>([]);
  const [paste, setPaste] = useState("");
  const [drafted, setDrafted] = useState<Record<string, boolean>>({});
  const [msg, setMsg] = useState("");
  const en = lang === "en";
  const t = (e: string, b: string) => (en ? e : b);

  const push = (texts: string[]) => {
    const at = new Date().toISOString();
    const add = texts.map((t) => t.trim().slice(0, MAX_COMMENT)).filter(Boolean)
      .map((text, i) => ({ id: `${Date.now()}-${queue.length + i}`, text, at }));
    setQueue((q) => [...q, ...add]);
  };
  const rows = useMemo(() => (ws ? projectQueue(queue, ws.stock, lang) : []), [queue, ws, lang]);

  const createDraft = async (id: string, variantId: string, qty: number) => {
    try {
      await mutate((w) => draftLiveClaim(w, variantId, qty));
      setDrafted((d) => ({ ...d, [id]: true }));
      setMsg(t(`Draft recorded for ${variantId} ×${qty} (simulation, audited). Stock unchanged.`, `${variantId} ×${num(qty, "bn")}-এর ড্রাফট রেকর্ড হয়েছে (সিমুলেশন, অডিটে লেখা)। স্টক অপরিবর্তিত।`));
    } catch (e) { setMsg(String((e as Error).message)); }
  };

  return (
    <div className="container">
      <PageHeader eyebrowEn="Studio · Rules mode" eyebrowBn="স্টুডিও · রুলস মোড" en="Live Sale Agent" bn="লাইভ সেল এজেন্ট" actions={<ResetButton />} />
      <p className="notice">{t("No stock is reserved before seller approval. The queue below is a projection against current stock.", "বিক্রেতার অনুমোদনের আগে কোনো স্টক রিজার্ভ হয় না। নিচের কিউ বর্তমান স্টকের ভিত্তিতে একটি হিসাব মাত্র।")}</p>
      <div className="grid-2" style={{ marginTop: 12 }}>
        <div className="card">
          <h2>{t("Comments", "কমেন্ট")}</h2>
          <div className="quick">{LIVE_SAMPLES.map((s) => <button key={s} onClick={() => push([s])}>{s}</button>)}</div>
          <label htmlFor="paste" style={{ display: "block", marginTop: 12 }}>{en ? `Paste comments (one per line, max ${MAX_COMMENT} chars each)` : `কমেন্ট পেস্ট করুন (প্রতি লাইনে একটি, সর্বোচ্চ ${num(MAX_COMMENT, "bn")} অক্ষর)`}</label>
          <textarea id="paste" rows={5} style={{ width: "100%", boxSizing: "border-box" }} value={paste} onChange={(e) => setPaste(e.target.value)} />
          <div className="row" style={{ marginTop: 8 }}>
            <button className="btn small" onClick={() => { push(paste.split(/\r?\n/)); setPaste(""); }}>{t("Add to queue", "কিউতে যোগ করুন")}</button>
            <button className="btn ghost small" onClick={() => { setQueue([]); setDrafted({}); }}>{t("Clear queue", "কিউ খালি করুন")}</button>
          </div>
          {ws && <p className="small muted">{t("Stock now", "এখনকার স্টক")}: {Object.entries(ws.stock).map(([k, v]) => `${k} ${num(v, lang)}`).join(" · ")}</p>}
        </div>
        <div className="card">
          <h2>{t("Claim queue (arrival order)", "ক্লেইম কিউ (আসার ক্রমে)")}</h2>
          {msg && <p className="notice ok">{msg}</p>}
          {rows.length === 0 && <p className="muted small">{t("No comments yet.", "এখনো কোনো কমেন্ট নেই।")}</p>}
          {rows.map((r, i) => {
            const [color, labelEn, labelBn] = CHIP[r.allocation];
            const label = en ? labelEn : labelBn;
            return (
              <div key={r.id} style={{ borderBottom: "1px solid var(--line)", padding: "8px 0" }}>
                <div className="spread">
                  <span>#{num(i + 1, lang)} “{r.text}”</span>
                  <span className={`chip ${color}`}>{label}</span>
                </div>
                {r.c.variantId && r.c.kind === "claim" && <div className="small muted">{variantLabel(r.c.variantId, lang)} ×{num(r.c.qty ?? 0, lang)}</div>}
                {r.allocation === "unclear" && <div className="small muted">{t("Missing", "যা নেই")}: {r.c.missing?.join(", ")} — {t("ask the buyer.", "ক্রেতাকে জিজ্ঞেস করুন।")}</div>}
                {r.allocation === "waitlist" && <div className="small muted">{t("Beyond remaining stock — waitlist.", "বাকি স্টকের বেশি — অপেক্ষা তালিকায়।")}</div>}
                {r.reply && <div className="small" style={{ whiteSpace: "pre-wrap" }}>{t("Reply draft (Rules)", "উত্তরের ড্রাফট (রুলস)")}: {r.reply}</div>}
                {r.allocation === "draft_claim" && r.c.variantId && (
                  <button className="btn secondary small" style={{ marginTop: 4 }} disabled={!ws || drafted[r.id]} onClick={() => createDraft(r.id, r.c.variantId!, r.c.qty!)}>
                    {drafted[r.id] ? t("Draft created", "ড্রাফট তৈরি হয়েছে") : t("Create draft", "ড্রাফট তৈরি করুন")}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
