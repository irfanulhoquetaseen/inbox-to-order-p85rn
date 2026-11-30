"use client";
import { useEffect, useState } from "react";

interface Health { aiMode: "live" | "rules"; provider: string; persistence: string }

export default function HealthStatus() {
  const [h, setH] = useState<Health | null>(null);
  const [err, setErr] = useState(false);
  useEffect(() => {
    let alive = true;
    fetch("/api/health")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((j: Health) => { if (alive) setH(j); })
      .catch(() => { if (alive) setErr(true); });
    return () => { alive = false; };
  }, []);
  if (err) return <p className="notice error">Could not read /api/health from this deployment.</p>;
  if (!h) return <p className="muted">Reading /api/health…</p>;
  return (
    <div className="row">
      <span className={`chip ${h.aiMode === "live" ? "green" : "amber"}`}>AI mode: {h.aiMode === "live" ? "Live AI" : "Rules"}</span>
      <span className="chip blue">Provider: {h.provider}</span>
      <span className="chip">Persistence: {h.persistence}</span>
    </div>
  );
}
