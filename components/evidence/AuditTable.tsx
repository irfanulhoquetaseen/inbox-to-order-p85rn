"use client";
import { useMemo, useState } from "react";
import { useWorkspace } from "@/components/useWorkspace";
import type { AuditEvent } from "@/lib/domain";

function kv(rec?: Record<string, string | number | boolean>): string {
  if (!rec) return "—";
  const parts = Object.entries(rec).map(([k, v]) => `${k}=${String(v)}`);
  return parts.length ? parts.join(", ") : "—";
}

export default function AuditTable() {
  const { ws } = useWorkspace();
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

  if (!ws) return <p className="muted">Loading audit log from this browser&apos;s IndexedDB…</p>;

  return (
    <div className="card">
      <div className="row" style={{ marginBottom: 10 }}>
        <label>
          Type{" "}
          <select value={type} onChange={(e) => setType(e.target.value)}>
            <option value="">All</option>
            {types.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </label>
        <label>
          Agent{" "}
          <select value={agent} onChange={(e) => setAgent(e.target.value)}>
            <option value="">All</option>
            {agents.map((a) => <option key={a} value={a}>{a}</option>)}
          </select>
        </label>
        <label>
          Ref / trace{" "}
          <input value={ref} onChange={(e) => setRef(e.target.value)} placeholder="e.g. NS-" style={{ width: 140 }} />
        </label>
        <span className="small muted">{shown.length} of {events.length} events</span>
      </div>
      {shown.length === 0 ? (
        <p className="muted">{events.length === 0 ? "No audit events yet. Run the demo on /presentation or /demo-user." : "No events match these filters."}</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Time</th><th>Event</th><th>Agent</th><th>Role</th><th>Mode</th><th>Ref</th><th>Trace</th><th>Before</th><th>After</th></tr>
            </thead>
            <tbody>
              {shown.map((e) => (
                <tr key={e.id}>
                  <td style={{ whiteSpace: "nowrap" }}>{new Date(e.at).toLocaleString()}</td>
                  <td>
                    <code>{e.type}</code>
                    {e.sample ? <> <span className="chip blue">Sample history</span></> : null}
                  </td>
                  <td>{e.agent}</td>
                  <td>{e.role}</td>
                  <td><span className={`chip ${e.mode === "live" ? "green" : e.mode === "seller" ? "blue" : ""}`}>{e.mode}</span></td>
                  <td><code>{e.ref || "—"}</code></td>
                  <td className="small"><code>{e.traceId}</code></td>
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
