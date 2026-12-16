"use client";

import { useState } from "react";

/** Mensagem pronta a copiar e colar na conversa do Airbnb/Booking. */
export function MessageCopy({ pt, en, initial }: { pt: string; en: string; initial: "pt" | "en" }) {
  const [lang, setLang] = useState<"pt" | "en">(initial);
  const [copied, setCopied] = useState(false);
  const text = lang === "pt" ? pt : en;
  return (
    <div className="flex flex-col gap-2">
      <div role="group" aria-label="Língua" className="flex gap-1">
        {(["pt", "en"] as const).map((l) => (
          <button key={l} type="button" onClick={() => setLang(l)} aria-pressed={lang === l}
            className={`rounded-md border px-2.5 py-1 text-xs font-medium ${lang === l ? "border-brand bg-brand-soft text-brand" : "border-[#ccd3e0] bg-white"}`}>
            {l.toUpperCase()}
          </button>
        ))}
      </div>
      <p className="whitespace-pre-line rounded-lg bg-canvas p-3 text-[13px] leading-relaxed text-[#2e3850] [overflow-wrap:anywhere]">{text}</p>
      <button type="button" className="btn self-start" onClick={async () => {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }}>
        {copied ? "Copiado ✓" : "Copiar mensagem"}
      </button>
    </div>
  );
}
