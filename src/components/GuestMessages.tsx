"use client";

import { useState } from "react";
import { SendMessage } from "@/components/SendMessage";
import type { PlannedMessage } from "@/lib/guest-messages";
import type { MsgLang } from "@/lib/messages";

function dayLabel(day: string, today: string) {
  if (day === today) return "hoje";
  const [, m, d] = day.split("-");
  return `${Number(d)}/${m}`;
}

/** Todas as mensagens de uma reserva, prontas a enviar, pela ordem em que tocam. */
export function GuestMessages({ bookingId, phone, plan, initialLang, today }: {
  bookingId: string;
  phone: string | null;
  plan: PlannedMessage[];
  initialLang: MsgLang;
  today: string;
}) {
  const [lang, setLang] = useState<MsgLang>(initialLang);
  const next = plan.find((m) => !m.sentAt && m.until >= today);
  return (
    <div className="flex flex-col gap-3">
      <div role="group" aria-label="Língua das mensagens" className="flex items-center gap-2">
        <span className="text-[13px] text-muted">Língua</span>
        {(["pt", "en"] as const).map((l) => (
          <button key={l} type="button" onClick={() => setLang(l)} aria-pressed={lang === l}
            className={`rounded-md border px-2.5 py-1 text-xs font-medium ${lang === l ? "border-brand bg-brand-soft text-brand" : "border-[#ccd3e0] bg-white"}`}>
            {l === "pt" ? "Português" : "Inglês"}
          </button>
        ))}
      </div>
      <ul className="flex flex-col divide-y divide-line border-y border-line">
        {plan.map((m) => {
          const late = !m.sentAt && m.until < today;
          const status = m.sentAt
            ? { t: "Enviada", c: "#1f8a55" }
            : late
              ? { t: "Já passou", c: "#a3acbd" }
              : m.due <= today
                ? { t: "Para enviar hoje", c: "#c27803" }
                : { t: `Enviar a ${dayLabel(m.due, today)}`, c: "#a3acbd" };
          return (
            <li key={m.kind}>
              <details open={m === next} className="group py-3">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3">
                  <span className="text-[14px] font-medium">{m.title}</span>
                  <span className="chip" style={{ color: status.c === "#a3acbd" ? "#5b6478" : status.c, ["--dot" as string]: status.c }}>{status.t}</span>
                </summary>
                <p className="mt-2 whitespace-pre-line rounded-lg bg-canvas p-3 text-[13px] leading-relaxed text-[#2e3850] [overflow-wrap:anywhere]">{m.text[lang]}</p>
                {!m.sentAt && !late && (
                  <div className="mt-2.5"><SendMessage bookingId={bookingId} kind={m.kind} phone={phone} text={m.text[lang]} /></div>
                )}
              </details>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
