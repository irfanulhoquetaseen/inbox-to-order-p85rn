"use client";
import { useMemo, useState } from "react";
import { useWorkspace } from "@/components/useWorkspace";
import type { AuditEvent } from "@/lib/domain";
import { dateTime, num, statusLabel } from "@/components/i18n";

function kv(rec?: Record<string, string | number | boolean>): string {
  if (!rec) return "—";
  const parts = Object.entries(rec).map(([k, v]) => `${k}=${String(v)}`);
  return parts.length ? parts.join(", ") : "—";
}

export default function AuditTable() {
  const { ws, lang } = useWorkspace();
  const en = lang === "en";
  const t = (e: string, b: string) => (en ? e : b);
  const [type, setType] = useState("");
  const [agent, setAgent] = useState("");
  const [ref, setRef] = useState("");

  const events: AuditEvent[] = useMemo(
    () => (ws ? [...ws.audit].sort((a, b) => (a.at < b.at ? 1 : a.at > b.at ? -1 : 0)) : []),
    [ws],
  );
  const types = useMemo(() => Array.from(new Set(events.map((e) => e.type))).sort(), [events]);
  const agents = useMemo(() => Array.from(new Set(events.map((e) => e.agent))).sort(), [events]);
  const q = ref.trim().toLowerCase();
  const shown = events.filter(
    (e) => (!type || e.type === type) && (!agent || e.agent === agent) && (!q || e.ref.toLowerCase().includes(q) || e.traceId.toLowerCase().includes(q)),
  );

  if (!ws) return <p className="muted">{t("Loading audit log from this browser's IndexedDB…", "এই ব্রাউজারের IndexedDB থেকে অডিট লগ লোড হচ্ছে…")}</p>;

  return (
    <div className="card">
      <div className="row" style={{ marginBottom: 10 }}>
        <label>
          {t("Type", "ধরন")}{" "}
          <select value={type} onChange={(e) => setType(e.target.value)}>
            <option value="">{t("All", "সব")}</option>
            {types.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </label>
        <label>
          {t("Agent", "এজেন্ট")}{" "}
          <select value={agent} onChange={(e) => setAgent(e.target.value)}>
            <option value="">{t("All", "সব")}</option>
            {agents.map((a) => <option key={a} value={a}>{a}</option>)}
          </select>
        </label>
        <label>
          {t("Ref / trace", "রেফ / ট্রেস")}{" "}
          <input value={ref} onChange={(e) => setRef(e.target.value)} placeholder={t("e.g. NS-", "যেমন NS-")} style={{ width: 140 }} />
        </label>
        <span className="small muted">{en ? `${shown.length} of ${events.length} events` : `${num(events.length, "bn")}টির মধ্যে ${num(shown.length, "bn")}টি ইভেন্ট`}</span>
      </div>
      {shown.length === 0 ? (
        <p className="muted">{events.length === 0 ? t("No audit events yet. Run the demo on /presentation or /demo-user.", "এখনো কোনো অডিট ইভেন্ট নেই। /presentation বা /demo-user-এ ডেমো চালান।") : t("No events match these filters.", "এই ফিল্টারে কোনো ইভেন্ট মেলেনি।")}</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>{t("Time", "সময়")}</th><th>{t("Event", "ইভেন্ট")}</th><th>{t("Agent", "এজেন্ট")}</th><th>{t("Role", "ভূমিকা")}</th><th>{t("Mode", "মোড")}</th><th>Ref</th><th>Trace</th><th>{t("Before", "আগে")}</th><th>{t("After", "পরে")}</th></tr>
            </thead>
            <tbody>
              {shown.map((e) => (
                <tr key={e.id}>
                  <td style={{ whiteSpace: "nowrap" }}>{dateTime(e.at, lang)}</td>
                  <td>
                    <code>{e.type}</code>
                    {e.sample ? <> <span className="chip blue">{t("Sample history", "নমুনা ইতিহাস")}</span></> : null}
                  </td>
                  <td>{e.agent}</td>
                  <td>{en ? e.role : statusLabel(e.role, "bn")}</td>
                  <td><span className={`chip ${e.mode === "live" ? "green" : e.mode === "seller" ? "blue" : ""}`}>{statusLabel(e.mode, lang)}</span></td>
                  <td className="cell-id"><code className="audit-id" title={e.ref || undefined}>{e.ref || "—"}</code></td>
                  <td className="small cell-id"><code className="audit-id" title={e.traceId}>{e.traceId}</code></td>
                  <td className="small">{kv(e.before)}</td>
                  <td className="small">{kv(e.after)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
