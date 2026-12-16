"use client";

import { useActionState } from "react";
import { addExpense, type FormState } from "./actions";
import { EXPENSE_CATEGORIES as CATEGORIES } from "@/lib/expenses";


export function ExpenseForm({ properties, today }: { properties: { id: string; name: string }[]; today: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(addExpense, {});
  const f = "flex flex-col gap-1.5";
  return (
    <form action={action} className="flex flex-col gap-3">
      <div className="grid grid-cols-[repeat(auto-fit,minmax(160px,1fr))] gap-3">
        <div className={f}><label htmlFor="e-prop" className="label">Casa</label>
          <select id="e-prop" name="property_id" className="input">{properties.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></div>
        <div className={f}><label htmlFor="e-date" className="label">Data</label>
          <input id="e-date" name="date" type="date" defaultValue={today} required className="input" /></div>
        <div className={f}><label htmlFor="e-cat" className="label">Categoria</label>
          <select id="e-cat" name="category" className="input">{Object.entries(CATEGORIES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
        <div className={f}><label htmlFor="e-desc" className="label">Descrição</label>
          <input id="e-desc" name="description" className="input" /></div>
        <div className={f}><label htmlFor="e-amount" className="label">Valor (€)</label>
          <input id="e-amount" name="amount" inputMode="decimal" required placeholder="0,00" className="input" /></div>
      </div>
      {state.error && <p className="text-sm text-red-700">{state.error}</p>}
      {state.ok && <p className="text-sm text-brand">{state.ok}</p>}
      <div><button type="submit" disabled={pending || !properties.length} className="btn-secondary">{pending ? "A guardar…" : "Registar despesa"}</button></div>
    </form>
  );
}
