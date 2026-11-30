import AdminPanel from "@/components/AdminPanel";
export const metadata = { title: "Admin — Inbox to Order" };
export default function Page() {
  return (
    <div className="container">
      <h1>Admin · demo operations</h1>
      <p className="muted small">Orders, stock, Insights brief, automations, active AI and persistence mode, export / reset / delete.</p>
      <AdminPanel />
    </div>
  );
}
