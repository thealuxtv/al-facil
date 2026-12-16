"use client";

import { useActionState } from "react";
import { generateGuide, type GuideState } from "../actions";

export function GuideNotesForm({ propertyId, notes, hasContent }: { propertyId: string; notes: string; hasContent: boolean }) {
  const [state, action, pending] = useActionState<GuideState, FormData>(generateGuide, {});
  return (
    <form action={action} className="flex flex-col gap-3">
      <input type="hidden" name="property_id" value={propertyId} />
      <label htmlFor="notes" className="label">As tuas notas</label>
      <textarea id="notes" name="notes" rows={12} defaultValue={notes} maxLength={4000}
        placeholder={"check-in 15h, check-out 11h\ncódigo da porta 4821, chave na caixa\nwifi Casa_Guest / palavra-passe …\nnão fumar, silêncio depois das 22h\nlixo: ecoponto na esquina\njantar: tasca no fim da rua\nemergência: o meu número …"}
        className="w-full rounded-lg border border-[#cfd3ce] bg-white p-3 text-sm leading-relaxed outline-none focus:border-brand focus:ring-2 focus:ring-brand-soft" />
      {state.error && <p className="text-sm text-red-700">{state.error}</p>}
      {state.ok && <p className="text-sm text-brand">{state.ok}</p>}
      <button type="submit" disabled={pending} className="btn h-12">
        {pending ? "A gerar o guia… (pode demorar até 1 minuto)" : hasContent ? "Gerar outra vez" : "Gerar guia com IA"}
      </button>
    </form>
  );
}
