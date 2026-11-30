import type { Metadata, Viewport } from "next";
import "./globals.css";
import Nav from "@/components/Nav";
import { WorkspaceProvider } from "@/components/useWorkspace";

export const metadata: Metadata = {
  title: "Inbox to Order — AI co-pilot for home-based social sellers",
  description: "Turns Messenger/WhatsApp conversations into verified, seller-approved orders. Demo with fictional shop data.",
};
export const viewport: Viewport = { themeColor: "#f6f3ec", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="bn">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,700;12..96,800&family=Instrument+Sans:wght@400;500;600;700&family=Noto+Sans+Bengali:wght@400;500;600;700&display=swap" />
      </head>
      <body>
        <WorkspaceProvider>
          <a href="#main" className="skip">Skip to content</a>
          <Nav />
          <main id="main">{children}</main>
          <footer className="site-footer"><div className="container small muted" style={{ paddingTop: 20, paddingBottom: 32 }}>Demo with fictional data (Naksha Studio). AI assistant replies are labelled Live AI / Rules / Seller. Every order needs seller approval.</div></footer>
        </WorkspaceProvider>
      </body>
    </html>
  );
}
