import type { Metadata } from "next";
import ResetButton from "@/components/ResetButton";
import AuditTable from "@/components/evidence/AuditTable";

export const metadata: Metadata = { title: "Audit log — Inbox to Order" };

export default function AuditPage() {
  return (
    <div className="container">
      <div className="spread">
        <h1>Audit log</h1>
        <ResetButton />
      </div>
      <p className="muted">
        Every agent and seller action is recorded with only safe before/after fields (no message text, phone numbers,
        tokens or addresses). Newest first. Events marked <span className="chip blue">Sample history</span> are fixture
        history and never changed live stock. Data lives in this browser&apos;s IndexedDB.
      </p>
      <AuditTable />
    </div>
  );
}
