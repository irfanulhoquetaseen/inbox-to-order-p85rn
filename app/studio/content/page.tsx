"use client";
import PageHeader from "@/components/PageHeader";
import { useEffect, useMemo, useState } from "react";
import { useWorkspace } from "@/components/useWorkspace";
import ResetButton from "@/components/ResetButton";
import { PRODUCTS } from "@/lib/domain";
import { POST_KINDS, generatePosts, groundingCheck, publishPost, type PostKind } from "@/lib/modules/content";

export default function ContentPage() {
  const { ws, mutate } = useWorkspace();
  const [productId, setProductId] = useState(PRODUCTS[0].id);
  const [kind, setKind] = useState<PostKind>("fb_bn");
  const [text, setText] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const generated = useMemo(() => (ws ? generatePosts(ws, productId) : null), [ws?.stock, productId]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (generated) setText(generated[kind]); }, [generated, kind]);
  const violations = ws ? groundingCheck(text, ws) : [];

  const copy = async () => { try { await navigator.clipboard.writeText(text); setMsg({ ok: true, text: "Copied." }); } catch { setMsg({ ok: false, text: "Copy failed — select and copy manually." }); } };
  const publish = async () => {
    try { await mutate((w) => publishPost(w, productId, kind, text)); setMsg({ ok: true, text: "Published (simulated) and audited. Nothing was posted to Facebook." }); }
    catch (e) { setMsg({ ok: false, text: (e as Error).message }); }
  };

  return (
    <div className="container">
      <PageHeader eyebrowEn="Studio · Rules mode" eyebrowBn="স্টুডিও · রুলস মোড" en="Content Agent" bn="কনটেন্ট এজেন্ট" actions={<ResetButton />} />
      <p className="muted small">Templates use only catalog prices and variants currently in stock. No fake scarcity, reviews or unverified claims.</p>
      <div className="grid-2">
        <div className="card">
          <label htmlFor="prod">Product</label>
          <select id="prod" value={productId} onChange={(e) => setProductId(e.target.value)} style={{ display: "block", marginBottom: 8 }}>
            {PRODUCTS.map((p) => <option key={p.id} value={p.id}>{p.nameEn} / {p.nameBn}</option>)}
          </select>
          <div className="tabs" role="tablist" style={{ flexWrap: "wrap" }}>
            {POST_KINDS.map((k) => <button key={k.kind} role="tab" aria-selected={kind === k.kind} onClick={() => setKind(k.kind)}>{k.label}</button>)}
          </div>
          <textarea rows={12} value={text} onChange={(e) => setText(e.target.value)} style={{ width: "100%", boxSizing: "border-box", marginTop: 8 }} aria-label="Post text (editable)" />
          <div className="row" style={{ marginTop: 8 }}>
            <button className="btn secondary small" onClick={copy}>Copy</button>
            <button className="btn small" disabled={!ws || violations.length > 0 || !text.trim()} onClick={publish}>Publish (simulated)</button>
            {generated && <button className="btn ghost small" onClick={() => setText(generated[kind])}>Regenerate</button>}
          </div>
          {msg && <p className={`notice ${msg.ok ? "ok" : "error"}`}>{msg.text}</p>}
        </div>
        <div className="card">
          <h2>Grounding check</h2>
          {violations.length === 0 ? <p className="notice ok">No violations: prices match catalog, no banned phrases, no out-of-stock variants.</p>
            : <ul className="notice error">{violations.map((v, i) => <li key={i}>{v.detail}</li>)}</ul>}
          <h2>Published (simulated)</h2>
          {ws && ws.posts.length === 0 && <p className="muted small">None yet.</p>}
          {ws?.posts.slice().reverse().map((p) => (
            <div key={p.id} className="small" style={{ borderBottom: "1px solid var(--line)", padding: "6px 0" }}>
              <strong>{p.kind}</strong> · {p.variantOrProduct} · {p.publishedAt?.slice(0, 16).replace("T", " ")}
              <div style={{ whiteSpace: "pre-wrap" }} className="muted">{p.text.slice(0, 160)}{p.text.length > 160 ? "…" : ""}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
