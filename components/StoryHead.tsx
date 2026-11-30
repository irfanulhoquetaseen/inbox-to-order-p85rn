"use client";
import Link from "next/link";
import type { ReactNode } from "react";
import { useWorkspace } from "./useWorkspace";

/** Story-mode page header: dark band, large display heading, follows the selected language. */
export default function StoryHead({ kickerEn, kickerBn, en, bn, subEn, subBn, links, action }: {
  kickerEn: string; kickerBn: string; en: string; bn: string; subEn: string; subBn: string;
  links?: { href: string; en: string; bn: string }[]; action?: ReactNode;
}) {
  const { lang } = useWorkspace();
  const isEn = lang === "en";
  return (
    <section className="story-head">
      <div className="wrap">
        <span className="kicker">{isEn ? kickerEn : kickerBn}</span>
        <h1 lang={isEn ? "en" : "bn"}>{isEn ? en : bn}</h1>
        <p>{isEn ? subEn : subBn}</p>
        {(links || action) && (
          <div className="row">
            {links?.map((l) => <Link key={l.href} className="btn outline-light small" href={l.href} style={{ color: "#fff", background: "transparent", borderColor: "rgba(255,255,255,.35)" }}>{isEn ? l.en : l.bn}</Link>)}
            {action}
          </div>
        )}
      </div>
    </section>
  );
}
