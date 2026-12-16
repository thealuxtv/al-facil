"use client";

import { useActionState } from "react";
import { deleteAccount, type SettingsState } from "./actions";

export function DeleteAccount() {
  const [state, action, pending] = useActionState<SettingsState, FormData>(deleteAccount, {});
  return (
    <form action={action} className="flex flex-col gap-3">
      <p className="text-sm leading-relaxed text-muted">
        Apaga de imediato a conta, as casas, as reservas, os dados dos hóspedes, as limpezas e as mensagens. As cópias
        de segurança são eliminadas ao fim de 30 dias. Esta ação não pode ser desfeita, por isso exporta antes o que
        precisares.
      </p>
      <label htmlFor="confirm" className="label">Escreve APAGAR para confirmar</label>
      <div className="flex flex-wrap gap-2">
        <input id="confirm" name="confirm" autoComplete="off" className="input max-w-[220px]" />
        <button type="submit" disabled={pending}
          className="inline-flex items-center rounded-lg border border-[#f1c4c0] bg-white px-4 text-sm font-medium text-[#b42318] hover:bg-[#fdeceb]">
          {pending ? "A apagar…" : "Apagar conta"}
        </button>
      </div>
      {state.error && <p role="alert" className="text-sm text-[#b42318]">{state.error}</p>}
    </form>
  );
}
