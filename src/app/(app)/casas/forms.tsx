"use client";

import { useActionState } from "react";
import { addFeed, createManualBooking, createProperty, deleteProperty, updateProperty, type FormState } from "./actions";
import type { Property, TaxRule } from "@/lib/types";

function Msg({ state }: { state: FormState }) {
  if (state.error) return <p className="text-sm text-red-700">{state.error}</p>;
  if (state.ok) return <p className="text-sm text-brand">{state.ok}</p>;
  return null;
}

export function NewPropertyForm({ rules }: { rules: TaxRule[] }) {
  const [state, action, pending] = useActionState<FormState, FormData>(createProperty, {});
  return (
    <form action={action} className="card flex flex-col gap-5 p-6">
      <div className="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="name" className="label">Nome da casa</label>
          <input id="name" name="name" required className="input" placeholder="Ex.: Apartamento Ribeira" />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="rnal" className="label">N.º de registo de AL (RNAL)</label>
          <input id="rnal" name="rnal" className="input" />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="address" className="label">Morada</label>
          <input id="address" name="address" className="input" />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="max_guests" className="label">Capacidade máxima</label>
          <input id="max_guests" name="max_guests" type="number" min={1} max={50} defaultValue={2} className="input" />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="tax_rule_id" className="label">Município (taxa turística)</label>
          <select id="tax_rule_id" name="tax_rule_id" className="input" defaultValue={rules[0]?.id ?? "none"}>
            {rules.map((r) => (
              <option key={r.id} value={r.id}>{r.municipality} · {Number(r.amount_per_night).toFixed(2)} €/noite</option>
            ))}
            <option value="none">Outro município (sem taxa configurada)</option>
          </select>
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="municipality" className="label">Nome do município (se escolheste &quot;Outro&quot;)</label>
          <input id="municipality" name="municipality" className="input" />
        </div>
      </div>
      <Msg state={state} />
      <div><button type="submit" disabled={pending} className="btn">{pending ? "A guardar…" : "Guardar casa"}</button></div>
    </form>
  );
}

export function AddFeedForm({ propertyId }: { propertyId: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(addFeed, {});
  return (
    <form action={action} className="flex flex-col gap-3">
      <input type="hidden" name="property_id" value={propertyId} />
      <div className="flex flex-wrap gap-2">
        <label htmlFor="source" className="sr-only">Plataforma</label>
        <select id="source" name="source" className="input w-36" defaultValue="airbnb">
          <option value="airbnb">Airbnb</option>
          <option value="booking">Booking.com</option>
          <option value="other">Outra</option>
        </select>
        <label htmlFor="url" className="sr-only">Link iCal</label>
        <input id="url" name="url" required placeholder="https://… (link de exportação do calendário)" className="input min-w-0 flex-1" />
        <button type="submit" disabled={pending} className="btn">{pending ? "A ligar…" : "Ligar"}</button>
      </div>
      <Msg state={state} />
    </form>
  );
}

export function ManualBookingForm({ propertyId }: { propertyId: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(createManualBooking, {});
  return (
    <form action={action} className="flex flex-col gap-3">
      <input type="hidden" name="property_id" value={propertyId} />
      <div className="grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-3">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="guest_name" className="label">Hóspede</label>
          <input id="guest_name" name="guest_name" required className="input" />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="check_in" className="label">Entrada</label>
          <input id="check_in" name="check_in" type="date" required className="input" />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="check_out" className="label">Saída</label>
          <input id="check_out" name="check_out" type="date" required className="input" />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="num_guests" className="label">Hóspedes</label>
          <input id="num_guests" name="num_guests" type="number" min={1} defaultValue={2} required className="input" />
        </div>
      </div>
      <Msg state={state} />
      <div><button type="submit" disabled={pending} className="btn-secondary">{pending ? "A criar…" : "Criar reserva"}</button></div>
    </form>
  );
}

export function PropertySettingsForm({ property, rules, cleaners }: {
  property: Property;
  rules: TaxRule[];
  cleaners: { id: string; name: string }[];
}) {
  const [state, action, pending] = useActionState<FormState, FormData>(updateProperty, {});
  const field = "flex flex-col gap-1.5";
  return (
    <form action={action} className="flex flex-col gap-5">
      <input type="hidden" name="property_id" value={property.id} />
      <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-4">
        <div className={field}><label htmlFor="s-name" className="label">Nome</label>
          <input id="s-name" name="name" required defaultValue={property.name} className="input" /></div>
        <div className={field}><label htmlFor="s-rnal" className="label">N.º RNAL</label>
          <input id="s-rnal" name="rnal" defaultValue={property.rnal ?? ""} className="input" /></div>
        <div className={field}><label htmlFor="s-address" className="label">Morada</label>
          <input id="s-address" name="address" defaultValue={property.address ?? ""} className="input" /></div>
        <div className={field}><label htmlFor="s-max" className="label">Capacidade máxima</label>
          <input id="s-max" name="max_guests" type="number" min={1} max={50} defaultValue={property.max_guests} className="input" /></div>
        <div className={field}><label htmlFor="s-tax" className="label">Taxa turística</label>
          <select id="s-tax" name="tax_rule_id" defaultValue="keep" className="input">
            <option value="keep">Manter ({property.municipality})</option>
            {rules.map((r) => <option key={r.id} value={r.id}>{r.municipality} · {Number(r.amount_per_night).toFixed(2)} €/noite</option>)}
            <option value="none">Sem taxa turística</option>
          </select></div>
        <div className={field}><label htmlFor="s-in" className="label">Hora de entrada</label>
          <input id="s-in" name="checkin_time" type="time" defaultValue={property.checkin_time?.slice(0, 5)} className="input" /></div>
        <div className={field}><label htmlFor="s-out" className="label">Hora de saída</label>
          <input id="s-out" name="checkout_time" type="time" defaultValue={property.checkout_time?.slice(0, 5)} className="input" /></div>
        <div className={field}><label htmlFor="s-price" className="label">Valor por limpeza (€)</label>
          <input id="s-price" name="cleaning_price" type="number" min={0} step="0.01" defaultValue={Number(property.cleaning_price ?? 0)} className="input" /></div>
        <div className={field}><label htmlFor="s-cleaner" className="label">Responsável pelas limpezas</label>
          <select id="s-cleaner" name="default_cleaner_id" defaultValue={property.default_cleaner_id ?? ""} className="input">
            <option value="">Por atribuir</option>
            {cleaners.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select></div>
      </div>
      <div className={field}>
        <label htmlFor="s-check" className="label">Lista de tarefas da limpeza (uma por linha)</label>
        <textarea id="s-check" name="cleaning_checklist" rows={5} defaultValue={property.cleaning_checklist ?? ""}
          className="rounded-lg border border-[#cfd3ce] bg-white p-3 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand-soft" />
      </div>
      <Msg state={state} />
      <div><button type="submit" disabled={pending} className="btn">{pending ? "A guardar…" : "Guardar definições"}</button></div>
    </form>
  );
}

export function DeletePropertyButton({ propertyId, name }: { propertyId: string; name: string }) {
  return (
    <form action={deleteProperty} onSubmit={(e) => {
      if (!confirm(`Apagar "${name}"? As reservas, hóspedes e limpezas desta casa também são apagados.`)) e.preventDefault();
    }}>
      <input type="hidden" name="property_id" value={propertyId} />
      <button type="submit" className="text-[13px] font-semibold text-red-700 hover:underline">Apagar esta casa</button>
    </form>
  );
}
