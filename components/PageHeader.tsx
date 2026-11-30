"use client";
import type { ReactNode } from "react";
import { useWorkspace } from "./useWorkspace";

/** Product-mode page header. Heading and subline follow the selected language. */
export default function PageHeader({ en, bn, subEn, subBn, eyebrowEn, eyebrowBn, actions, children }: {
  en: string; bn: string; subEn?: ReactNode; subBn?: ReactNode; eyebrowEn?: string; eyebrowBn?: string; actions?: ReactNode; children?: ReactNode;
}) {
  const { lang } = useWorkspace();
  const isEn = lang === "en";
  const sub = isEn ? subEn : (subBn ?? subEn);
  const eyebrow = isEn ? eyebrowEn : (eyebrowBn ?? eyebrowEn);
  return (
    <div className="page-head">
      <div style={{ minWidth: 0, flex: "1 1 420px" }}>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1 lang={isEn ? "en" : "bn"}>{isEn ? en : bn}</h1>
        {sub && <p className="sub">{sub}</p>}
        {children}
      </div>
      {actions && <div className="actions">{actions}</div>}
    </div>
  );
}
