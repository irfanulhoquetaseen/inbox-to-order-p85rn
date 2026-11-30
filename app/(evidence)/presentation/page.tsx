import type { Metadata } from "next";
import ResetButton from "@/components/ResetButton";
import GuidedDemo from "@/components/evidence/GuidedDemo";

export const metadata: Metadata = { title: "90-second demo — Inbox to Order" };

export default function PresentationPage() {
  return (
    <div className="container">
      <div className="spread">
        <h1>90-second guided demo</h1>
        <ResetButton />
      </div>
      <p className="muted">
        A fixed buyer scenario on the Messenger conversation, run through the real Orchestrator and Order Agent. Each step
        shows the expected outcome and the state actually observed in this browser&apos;s workspace.
      </p>
      <p className="row small">
        Watch it live: <a href="/demo-user">Buyer chat</a> · <a href="/demo-admin">Seller workbench</a> · <a href="/audit">Audit log</a>
      </p>
      <GuidedDemo />
    </div>
  );
}
