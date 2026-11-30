"use client";
import type { Interpretation, Workspace } from "../domain";
import { newTraceId } from "../audit";
import { interpretContext, routeBuyerMessage } from "./orchestrator";
import { approveDraft, type ApproveResult } from "./orderApproval";
import { MAX_INPUT } from "./redact";

type Mutate = <T>(fn: (ws: Workspace) => T) => Promise<T>;

/** Buyer message → (server) Interpreter → (local, one transaction) Validator/Responder. */
export async function runBuyerTurn(mutate: Mutate, conversationId: string, text: string): Promise<{ mode: "live" | "rules"; reason?: string }> {
  const clean = text.trim().slice(0, MAX_INPUT);
  if (!clean) return { mode: "rules" };
  const ctx = await mutate((ws) => interpretContext(ws, conversationId));
  let interp: Interpretation | null = null;
  let mode: "live" | "rules" = "rules";
  let reason: string | undefined;
  try {
    const r = await fetch("/api/interpret", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text: clean, context: ctx }) });
    const j = await r.json();
    if (j.mode === "live" && j.interpretation) { interp = j.interpretation; mode = "live"; } else reason = j.reason;
  } catch { reason = "network"; }
  const traceId = newTraceId();
  await mutate((ws) => routeBuyerMessage(ws, conversationId, clean, interp, mode, traceId));
  return { mode, reason };
}

export async function approveDraftAction(mutate: Mutate, draftId: string, revision: number): Promise<ApproveResult> {
  const traceId = newTraceId();
  return mutate((ws) => approveDraft(ws, draftId, revision, traceId));
}
