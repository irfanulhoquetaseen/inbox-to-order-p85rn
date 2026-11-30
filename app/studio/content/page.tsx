"use client";
import PageHeader from "@/components/PageHeader";
import { useEffect, useMemo, useState } from "react";
import { useWorkspace } from "@/components/useWorkspace";
import ResetButton from "@/components/ResetButton";
import { PRODUCTS } from "@/lib/domain";
import { dateTime } from "@/components/i18n";
import { POST_KINDS, generatePosts, groundingCheck, publishPost, type PostKind } from "@/lib/modules/content";

const KIND_BN: Record<PostKind, string> = { fb_bn: "ফেসবুক পোস্ট (বাংলা)", fb_en: "ফেসবুক পোস্ট (ইংরেজি)", live_script: "লাইভ সেলের স্ক্রিপ্ট", whatsapp_status: "হোয়াটসঅ্যাপ স্ট্যাটাস" };

export default function ContentPage() {
  const { ws, mutate, lang } = useWorkspace();
  const en = lang === "en";
  const t = (e: string, b: string) => (en ? e : b);

  const [productId, setProductId] = useState(PRODUCTS[0].id);
  const [kind, setKind] = useState<PostKind>("fb_bn");
  const [text, setText] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const generated = useMemo(() => (ws ? generatePosts(ws, productId) : null), [ws?.stock, productId]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (generated) setText(generated[kind]); }, [generated, kind]);
  const violations = ws ? groundingCheck(text, ws) : [];

  const copy = async () => { try { await navigator.clipboard.writeText(text); setMsg({ ok: true, text: t("Copied.", "কপি হয়েছে।") }); } catch { setMsg({ ok: false, text: t("Copy failed — select and copy manually.", "কপি হয়নি — নিজে সিলেক্ট করে কপি করুন।") }); } };
  const publish = async () => {
    try { await mutate((w) => publishPost(w, productId, kind, text)); setMsg({ ok: true, text: t("Published (simulated) and audited. Nothing was posted to Facebook.", "প্রকাশিত (সিমুলেটেড) ও অডিটে লেখা হয়েছে। ফেসবুকে কিছু পোস্ট হয়নি।") }); }
    catch (e) { setMsg({ ok: false, text: (e as Error).message }); }
  };

  return (
    <div className="container">
      <PageHeader eyebrowEn="Studio · Rules mode" eyebrowBn="স্টুডিও · রুলস মোড" en="Content Agent" bn="কনটেন্ট এজেন্ট" actions={<ResetButton />} />
      <p className="muted small">{t("Templates use only catalog prices and variants currently in stock. No fake scarcity, reviews or unverified claims.", "টেমপ্লেটে শুধু ক্যাটালগের দাম আর এখন স্টকে থাকা ভ্যারিয়েন্ট ব্যবহার হয়। কোনো ভুয়া সংকট, রিভিউ বা যাচাইহীন দাবি নেই।")}</p>
      <div className="grid-2">
        <div className="card">
          <label htmlFor="prod">{t("Product", "পণ্য")}</label>
          <select id="prod" value={productId} onChange={(e) => setProductId(e.target.value)} style={{ display: "block", marginBottom: 8 }}>
            {PRODUCTS.map((p) => <option key={p.id} value={p.id}>{en ? p.nameEn : p.nameBn}</option>)}
          </select>
          <div className="tabs" role="tablist" aria-label={t("Post type", "পোস্টের ধরন")} style={{ flexWrap: "wrap" }}>
            {POST_KINDS.map((k) => <button key={k.kind} role="tab" aria-selected={kind === k.kind} onClick={() => setKind(k.kind)}>{en ? k.label : KIND_BN[k.kind]}</button>)}
          </div>
          <textarea rows={12} value={text} onChange={(e) => setText(e.target.value)} style={{ width: "100%", boxSizing: "border-box", marginTop: 8 }} aria-label={t("Post text (editable)", "পোস্টের লেখা (সম্পাদনাযোগ্য)")} />
          <div className="row" style={{ marginTop: 8 }}>
            <button className="btn secondary small" onClick={copy}>{t("Copy", "কপি")}</button>
            <button className="btn small" disabled={!ws || violations.length > 0 || !text.trim()} onClick={publish}>{t("Publish (simulated)", "প্রকাশ (সিমুলেটেড)")}</button>
            {generated && <button className="btn ghost small" onClick={() => setText(generated[kind])}>{t("Regenerate", "আবার তৈরি করুন")}</button>}
          </div>
          {msg && <p className={`notice ${msg.ok ? "ok" : "error"}`}>{msg.text}</p>}
        </div>
        <div className="card">
          <h2>{t("Grounding check", "তথ্য-ভিত্তি যাচাই")}</h2>
          {violations.length === 0 ? <p className="notice ok">{t("No violations: prices match catalog, no banned phrases, no out-of-stock variants.", "কোনো সমস্যা নেই: দাম ক্যাটালগের সাথে মেলে, নিষিদ্ধ শব্দ নেই, স্টক শেষ এমন ভ্যারিয়েন্ট নেই।")}</p>
            : <ul className="notice error">{violations.map((v, i) => <li key={i}>{v.detail}</li>)}</ul>}
          <h2>{t("Published (simulated)", "প্রকাশিত (সিমুলেটেড)")}</h2>
          {ws && ws.posts.length === 0 && <p className="muted small">{t("None yet.", "এখনো কিছু নেই।")}</p>}
          {ws?.posts.slice().reverse().map((p) => (
            <div key={p.id} className="small" style={{ borderBottom: "1px solid var(--line)", padding: "6px 0" }}>
              <strong>{en ? (POST_KINDS.find((k) => k.kind === p.kind)?.label ?? p.kind) : (KIND_BN[p.kind as PostKind] ?? p.kind)}</strong> · {p.variantOrProduct} · {p.publishedAt ? dateTime(p.publishedAt, lang) : ""}
              <div style={{ whiteSpace: "pre-wrap" }} className="muted">{p.text.slice(0, 160)}{p.text.length > 160 ? "…" : ""}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
