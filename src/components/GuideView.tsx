"use client";

import { useState } from "react";
import { GUIDE_LANGS, LANG_LABEL, type GuideContent, type GuideLang } from "@/lib/guide";

/** Mostra o guia com separadores de língua. Usado na pré-visualização e na página pública. */
export function GuideView({ content, initialLang = "pt", compact = false }: {
  content: GuideContent;
  initialLang?: GuideLang;
  compact?: boolean;
}) {
  const [lang, setLang] = useState<GuideLang>(initialLang);
  const g = content[lang];
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className={compact ? "text-lg font-bold" : "text-2xl font-bold"}>{g.title}</h2>
        <div role="group" aria-label="Língua / Language" className="flex gap-1">
          {GUIDE_LANGS.map((l) => (
            <button key={l} type="button" onClick={() => setLang(l)} aria-pressed={lang === l}
              className={`rounded-md border px-2.5 py-1 text-xs font-bold ${lang === l ? "border-brand bg-brand-soft text-brand" : "border-[#cfd3ce] bg-white text-[#3d4340]"}`}>
              {LANG_LABEL[l]}
            </button>
          ))}
        </div>
      </div>
      <div className={compact ? "grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-3" : "flex flex-col gap-3"}>
        {g.sections.map((s, i) => {
          const emergency = /emerg|urgen|112/i.test(s.title);
          return (
            <section key={i} className={`rounded-xl p-4 ${emergency ? "bg-[#fdedea]" : compact ? "bg-canvas" : "bg-white"}`}>
              <h3 className={`text-sm font-bold ${emergency ? "text-[#8a2414]" : ""}`}>{s.title}</h3>
              <p className={`mt-1 whitespace-pre-line text-sm leading-relaxed ${emergency ? "text-[#5e1a10]" : "text-[#3d4340]"}`}>{s.body}</p>
            </section>
          );
        })}
      </div>
    </div>
  );
}
