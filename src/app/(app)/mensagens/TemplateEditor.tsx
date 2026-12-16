"use client";

import { useActionState, useState } from "react";
import { KIND_INFO, MESSAGE_KINDS, VARIABLES, renderTemplate, type MessageKind } from "@/lib/messages";
import { resetTemplate, saveTemplate, type SaveState } from "./actions";

export type TemplateData = { kind: MessageKind; enabled: boolean; body_pt: string; body_en: string; custom: boolean };

const SAMPLE = {
  nome: "Claire",
  casa: "Casa do Rio",
  entrada: "18 de dezembro",
  saida: "22 de dezembro",
  hora_entrada: "15:00",
  hora_saida: "11:00",
  link_checkin: "https://…/c/exemplo",
  link_guia: "https://…/g/exemplo",
};

function Editor({ t }: { t: TemplateData }) {
  const [state, action, pending] = useActionState<SaveState, FormData>(saveTemplate, {});
  const [lang, setLang] = useState<"pt" | "en">("pt");
  const [pt, setPt] = useState(t.body_pt);
  const [en, setEn] = useState(t.body_en);
  const info = KIND_INFO[t.kind];
  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="text-lg font-semibold">{info.title}</h2>
        <p className="mt-1 text-[13px] text-muted">{info.when}</p>
      </div>
      <form action={action} className="flex flex-col gap-3">
        <input type="hidden" name="kind" value={t.kind} />
        <input type="hidden" name="body_pt" value={pt} />
        <input type="hidden" name="body_en" value={en} />
        <div role="group" aria-label="Língua" className="flex gap-1">
          {(["pt", "en"] as const).map((l) => (
            <button key={l} type="button" onClick={() => setLang(l)} aria-pressed={lang === l}
              className={`rounded-md border px-2.5 py-1 text-xs font-bold uppercase ${lang === l ? "border-brand bg-brand-soft text-brand" : "border-[#cfd3ce] bg-white"}`}>
              {l === "pt" ? "Português" : "Inglês (outros hóspedes)"}
            </button>
          ))}
        </div>
        <label htmlFor={`body-${t.kind}`} className="sr-only">Texto da mensagem</label>
        <textarea id={`body-${t.kind}`} rows={8} value={lang === "pt" ? pt : en}
          onChange={(e) => (lang === "pt" ? setPt(e.target.value) : setEn(e.target.value))}
          className="w-full rounded-lg border border-[#cfd3ce] bg-white p-3 text-sm leading-relaxed outline-none focus:border-brand focus:ring-2 focus:ring-brand-soft" />
        <div className="flex flex-wrap gap-1.5 text-xs">
          {VARIABLES.map((v) => <code key={v} className="rounded bg-[#eeefec] px-1.5 py-0.5 text-[#4a504d]">{v}</code>)}
        </div>
        <div className="rounded-lg bg-canvas p-4">
          <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted">Pré-visualização</p>
          <p className="whitespace-pre-line text-sm leading-relaxed">{renderTemplate(lang === "pt" ? pt : en, SAMPLE)}</p>
        </div>
        {info.auto && (
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="enabled" defaultChecked={t.enabled} className="h-4 w-4 accent-brand" />
            Enviar automaticamente por email (quando o hóspede deixou o email no check-in)
          </label>
        )}
        {!info.auto && <input type="hidden" name="enabled" value="on" />}
        {state.error && <p className="text-sm text-red-700">{state.error}</p>}
        {state.ok && <p className="text-sm text-brand">{state.ok}</p>}
        <div className="flex flex-wrap items-center gap-3">
          <button type="submit" disabled={pending} className="btn">{pending ? "A guardar…" : "Guardar"}</button>
        </div>
      </form>
      {t.custom && (
        <form action={resetTemplate}>
          <input type="hidden" name="kind" value={t.kind} />
          <button type="submit" className="text-[13px] font-semibold text-muted hover:underline">Repor o texto original</button>
        </form>
      )}
    </div>
  );
}

export function TemplateEditor({ templates }: { templates: TemplateData[] }) {
  const [current, setCurrent] = useState<MessageKind>("confirmacao");
  const byKind = new Map(templates.map((t) => [t.kind, t]));
  return (
    <div className="flex flex-wrap items-start gap-6">
      <nav aria-label="Modelos" className="card flex min-w-0 flex-[1_1_280px] flex-col gap-1 p-2">
        {MESSAGE_KINDS.map((k) => {
          const t = byKind.get(k)!;
          const info = KIND_INFO[k];
          const on = !info.auto || t.enabled;
          return (
            <button key={k} type="button" onClick={() => setCurrent(k)}
              className={`flex items-center justify-between gap-3 rounded-lg p-3 text-left ${current === k ? "bg-brand-soft" : "hover:bg-canvas"}`}>
              <span className="flex flex-col gap-0.5">
                <span className="text-sm font-semibold">{info.title}</span>
                <span className="text-xs text-muted">{info.auto ? "Automática" : "Para copiar"}</span>
              </span>
              <span className={`chip ${on ? "bg-[#ddf3e4] text-[#17603a]" : "bg-[#eeefec] text-[#4a504d]"}`}>{on ? "Ativa" : "Desligada"}</span>
            </button>
          );
        })}
      </nav>
      <section className="card min-w-0 flex-[999_1_440px] p-5">
        <Editor key={current} t={byKind.get(current)!} />
      </section>
    </div>
  );
}
