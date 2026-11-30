"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useWorkspace } from "./useWorkspace";

/**
 * A destructive button that asks for confirmation inline instead of using window.confirm().
 * First click shows the question with Confirm / Cancel; Escape or Cancel closes it.
 */
export default function ConfirmButton({ label, question, confirmLabel, onConfirm, disabled, className = "btn danger small" }: {
  label: ReactNode; question: ReactNode; confirmLabel: ReactNode; onConfirm: () => unknown; disabled?: boolean; className?: string;
}) {
  const { lang } = useWorkspace();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);

  useEffect(() => {
    if (open) cancelRef.current?.focus();
    else if (wasOpen.current) triggerRef.current?.focus();
    wasOpen.current = open;
  }, [open]);

  if (!open) {
    return <button ref={triggerRef} type="button" className={className} disabled={disabled} onClick={() => setOpen(true)}>{label}</button>;
  }
  return (
    <div className="confirm-inline" role="alertdialog" aria-label={typeof label === "string" ? label : undefined}
      onKeyDown={(e) => { if (e.key === "Escape") { e.stopPropagation(); setOpen(false); } }}>
      <span className="q">{question}</span>
      <button type="button" className="btn danger small" disabled={busy} onClick={async () => {
        setBusy(true);
        try { await onConfirm(); } finally { setBusy(false); setOpen(false); }
      }}>{confirmLabel}</button>
      <button ref={cancelRef} type="button" className="btn ghost small" onClick={() => setOpen(false)}>{lang === "en" ? "Cancel" : "বাতিল"}</button>
    </div>
  );
}
