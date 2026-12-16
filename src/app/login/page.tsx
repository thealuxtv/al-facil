"use client";

import { Suspense, useActionState, useState } from "react";
import { useSearchParams } from "next/navigation";
import { signIn, signUp, type AuthState } from "./actions";
import { AZULEJO, Logo } from "@/components/brand";

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}

function LoginForm() {
  const params = useSearchParams();
  const [mode, setMode] = useState<"in" | "up">(params.get("modo") === "criar" ? "up" : "in");
  const [state, action, pending] = useActionState<AuthState, FormData>(mode === "in" ? signIn : signUp, {});

  return (
    <main className="grid min-h-screen md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <section style={{ backgroundImage: AZULEJO }} className="hidden flex-col justify-between bg-brand p-10 text-[#c9d6f5] md:flex">
        <Logo />
        <div className="max-w-sm">
          <p className="text-[26px] font-bold leading-snug text-white">Check-ins, SIBA e taxa turística tratados antes de o hóspede chegar.</p>
          <p className="mt-3 text-[15px] leading-relaxed">Para quem gere uma a cinco casas de Alojamento Local e não quer passar as noites em papelada.</p>
        </div>
        <p className="text-[13px] text-[#93a7da]">Feito em Portugal</p>
      </section>
      <div className="flex items-center justify-center p-6">
      <div className="w-full max-w-sm">
        <div className="mb-8 md:hidden"><Logo light={false} /></div>
        <h1 className="text-2xl font-bold tracking-tight">{mode === "in" ? "Entrar" : "Criar conta"}</h1>
        <form action={action} className="mt-6 flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="email" className="label">Email</label>
            <input id="email" name="email" type="email" required autoComplete="email" className="input" />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="password" className="label">Palavra-passe</label>
            <input id="password" name="password" type="password" required minLength={mode === "up" ? 8 : undefined}
              autoComplete={mode === "in" ? "current-password" : "new-password"} className="input" />
          </div>
          {mode === "up" && (
            <p className="text-[13px] leading-relaxed text-muted">
              Ao criar conta, aceitas os <a href="/termos" target="_blank" className="text-brand underline">Termos de serviço</a> e
              a <a href="/privacidade" target="_blank" className="text-brand underline">Política de privacidade</a>.
            </p>
          )}
          {state.error && <p className="text-sm text-red-700">{state.error}</p>}
          {state.message && <p className="text-sm text-brand">{state.message}</p>}
          <button type="submit" disabled={pending} className="btn h-11">
            {pending ? "A aguardar…" : mode === "in" ? "Entrar" : "Criar conta"}
          </button>
        </form>
        <button type="button" onClick={() => setMode(mode === "in" ? "up" : "in")}
          className="mt-4 text-sm font-medium text-brand hover:underline">
          {mode === "in" ? "Ainda não tens conta? Criar conta" : "Já tens conta? Entrar"}
        </button>
      </div>
      </div>
    </main>
  );
}
