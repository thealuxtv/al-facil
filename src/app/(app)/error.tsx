"use client";

export default function AppError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="card mx-auto flex max-w-2xl flex-col gap-3 p-6">
      <h1 className="text-xl font-bold">Ocorreu um erro</h1>
      <p className="text-sm text-muted">
        Não foi possível carregar esta página. Tenta outra vez; se o erro continuar, consulta os registos das funções no Netlify
        {error.digest ? ` (código ${error.digest})` : ""}.
      </p>
      <div>
        <button type="button" onClick={reset} className="btn">Tentar outra vez</button>
      </div>
    </div>
  );
}
