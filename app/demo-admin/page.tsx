import SellerWorkbench from "@/components/SellerWorkbench";
export const metadata = { title: "Seller workbench — Inbox to Order" };
export default function Page() {
  return (
    <div className="container">
      <h1>Seller workbench</h1>
      <p className="muted small">Inbox → conversation → draft. The AI never confirms orders; you approve. Approval re-validates stock, revision and delivery rate in one transaction.</p>
      <SellerWorkbench />
    </div>
  );
}
