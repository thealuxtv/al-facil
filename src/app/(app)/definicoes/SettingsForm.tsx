"use client";

import { useActionState } from "react";
import { saveSettings, type SettingsState } from "./actions";

export function SettingsForm({ email, accountEmail, notifyCheckin, dailyDigest }: {
  email: string | null;
  accountEmail: string | null;
  notifyCheckin: boolean;
  dailyDigest: boolean;
}) {
  const [state, action, pending] = useActionState<SettingsState, FormData>(saveSettings, {});
  return (
    <form action={action} className="flex flex-col gap-4">
      <div className="flex max-w-md flex-col gap-1.5">
        <label htmlFor="notify_email" className="label">Email para avisos</label>
        <input id="notify_email" name="notify_email" type="email" defaultValue={email ?? ""} placeholder={accountEmail ?? ""} className="input" />
        <span className="text-xs text-muted">Vazio = o email da tua conta{accountEmail ? ` (${accountEmail})` : ""}. É também o endereço de resposta das mensagens aos hóspedes.</span>
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="notify_checkin" defaultChecked={notifyCheckin} className="h-4 w-4 accent-brand" />
        Avisar-me quando um hóspede preenche o check-in
      </label>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="daily_digest" defaultChecked={dailyDigest} className="h-4 w-4 accent-brand" />
        Resumo diário de manhã (entradas, saídas, limpezas, SIBA e, no início do mês, a taxa turística a declarar)
      </label>
      {state.error && <p className="text-sm text-red-700">{state.error}</p>}
      {state.ok && <p className="text-sm text-brand">{state.ok}</p>}
      <div><button type="submit" disabled={pending} className="btn">{pending ? "A guardar…" : "Guardar"}</button></div>
    </form>
  );
}
