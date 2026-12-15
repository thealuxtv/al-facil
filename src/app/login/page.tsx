"use client";

import { useActionState, useState } from "react";
import { signIn, signUp, type AuthState } from "./actions";

export default function LoginPage() {
  const [mode, setMode] = useState<"in" | "up">("in");
  const [state, action, pending] = useActionState<AuthState, FormData>(mode === "in" ? signIn : signUp, {});

  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <div className="card w-full max-w-sm p-8">
        <div className="mb-6 flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand text-sm font-bold text-white">AL</div>
          <span className="text-lg font-bold">AL Fácil</span>
        </div>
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
          {state.error && <p className="text-sm text-red-700">{state.error}</p>}
          {state.message && <p className="text-sm text-brand">{state.message}</p>}
          <button type="submit" disabled={pending} className="btn h-11">
            {pending ? "A aguardar…" : mode === "in" ? "Entrar" : "Criar conta"}
          </button>
        </form>
        <button type="button" onClick={() => setMode(mode === "in" ? "up" : "in")}
          className="mt-4 text-sm font-semibold text-brand hover:underline">
          {mode === "in" ? "Ainda não tens conta? Criar conta" : "Já tens conta? Entrar"}
        </button>
      </div>
    </main>
  );
}
