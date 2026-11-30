import { nowIso, rid, type AuditEvent, type Workspace } from "./domain";

/** Append a SAFE audit event. Never pass raw message text, phone numbers, tokens or identifiers. */
export function addAudit(ws: Workspace, e: Omit<AuditEvent, "id" | "at"> & { at?: string }): AuditEvent {
  const ev: AuditEvent = { id: rid("A-", 10), at: e.at ?? nowIso(), ...e };
  ws.audit.push(ev);
  return ev;
}
export const newTraceId = () => rid("T-", 10);
