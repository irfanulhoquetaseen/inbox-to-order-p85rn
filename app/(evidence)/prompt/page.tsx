import PageHeader from "@/components/PageHeader";
import type { Metadata } from "next";
import { readFile } from "node:fs/promises";
import path from "node:path";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const metadata: Metadata = { title: "Master prompt — Inbox to Order" };

async function loadPrompt(): Promise<string | null> {
  try {
    return await readFile(path.join(process.cwd(), "MASTER_PROMPT.txt"), "utf8");
  } catch {
    return null;
  }
}

export default async function PromptPage() {
  const text = await loadPrompt();
  return (
    <div className="container">
      <PageHeader eyebrowEn="Governance" eyebrowBn="গভর্ন্যান্স" en="Master prompt" bn="মাস্টার প্রম্পট" />
      <p className="muted">The exact master prompt used to build this project, served verbatim as text.</p>
      {text === null ? (
        <div className="notice">
          <strong>Exact source outstanding.</strong> When the file <code>MASTER_PROMPT.txt</code> is present at the project
          root, its exact text is served here verbatim. No paraphrase is shown in its place.
        </div>
      ) : (
        <pre className="code">{text}</pre>
      )}
    </div>
  );
}
