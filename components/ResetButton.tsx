"use client";
import { useWorkspace } from "./useWorkspace";

export default function ResetButton({ label = "Reset demo" }: { label?: string }) {
  const { reset, ws } = useWorkspace();
  return (
    <button className="btn danger small" disabled={!ws} onClick={() => { if (confirm("Reset the demo to the fixture data?")) reset(); }}>
      ↺ {label}
    </button>
  );
}
