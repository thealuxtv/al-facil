"use client";

import { useActionState } from "react";
import { addCleaner, assignCleaner, type FormState } from "./actions";

export function AssignCleaner({ cleaningId, cleanerId, cleaners }: {
  cleaningId: string;
  cleanerId: string | null;
  cleaners: { id: string; name: string }[];
}) {
  return (
    <form action={assignCleaner}>
      <input type="hidden" name="cleaning_id" value={cleaningId} />
      <label className="sr-only" htmlFor={`cl-${cleaningId}`}>Responsável</label>
      <select id={`cl-${cleaningId}`} name="cleaner_id" defaultValue={cleanerId ?? ""}
        onChange={(e) => e.currentTarget.form?.requestSubmit()}
        className={`h-9 rounded-lg border px-2 text-sm ${cleanerId ? "border-[#cfd3ce] bg-white" : "border-[#e5c17f] bg-[#fff6e5] text-[#7a4a06]"}`}>
        <option value="">Por atribuir</option>
        {cleaners.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
      </select>
    </form>
  );
}

export function AddCleanerForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(addCleaner, {});
  return (
    <form action={action} className="flex flex-col gap-3">
      <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-3">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="name" className="label">Nome (pessoa ou empresa)</label>
          <input id="name" name="name" required className="input" />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="phone" className="label">Telemóvel (opcional)</label>
          <input id="phone" name="phone" type="tel" className="input" />
        </div>
      </div>
      {state.error && <p className="text-sm text-red-700">{state.error}</p>}
      {state.ok && <p className="text-sm text-brand">{state.ok}</p>}
      <div><button type="submit" disabled={pending} className="btn">{pending ? "A adicionar…" : "Adicionar à equipa"}</button></div>
    </form>
  );
}
