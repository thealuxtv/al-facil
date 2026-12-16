import { Sidebar } from "@/components/Sidebar";
import { isDemo } from "@/lib/demo/mode";
import { createClient } from "@/lib/supabase/server";

type DbStatus = { ok: true } | { ok: false; kind: "missing" | "permission" | "other"; detail: string };

/** Verifica se as tabelas existem e se a app tem permissão para as ler. */
async function databaseStatus(): Promise<DbStatus> {
  if (isDemo) return { ok: true };
  const supabase = await createClient();
  const { error } = await supabase.from("bookings").select("id").limit(1);
  if (!error) return { ok: true };
  const detail = `${error.code ?? "?"}: ${error.message}`;
  // PGRST205 / 42P01: a tabela não existe · 42501: sem permissão
  if (error.code === "PGRST205" || error.code === "42P01") return { ok: false, kind: "missing", detail };
  if (error.code === "42501") return { ok: false, kind: "permission", detail };
  return { ok: false, kind: "other", detail };
}

const SETUP_TEXT = {
  missing: {
    title: "Falta criar as tabelas da base de dados",
    body: "No Supabase, abre o SQL Editor, cola o conteúdo de supabase/migrations/0001_init.sql e carrega em Run. Depois atualiza esta página.",
  },
  permission: {
    title: "A app não tem permissão para ler as tabelas",
    body: "No Supabase, abre o SQL Editor, cola o conteúdo de supabase/migrations/0002_grants.sql e carrega em Run. Depois atualiza esta página.",
  },
  other: {
    title: "Não foi possível ler a base de dados",
    body: "Copia o erro abaixo e envia-o para análise.",
  },
};

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const status = await databaseStatus();
  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <Sidebar />
      <main className="min-w-0 flex-1 p-6 md:p-8">
        {isDemo && (
          <p className="mx-auto mb-6 max-w-6xl rounded-lg bg-[#e3ecfb] px-4 py-2.5 text-[13px] text-[#24477a]">
            <strong>Modo demonstração:</strong> dados fictícios em memória, que voltam ao início quando reinicias o servidor.
          </p>
        )}
        {status.ok ? (
          <div className="mx-auto flex max-w-6xl flex-col gap-6">{children}</div>
        ) : (
          <div className="card mx-auto flex max-w-2xl flex-col gap-3 p-6">
            <h1 className="text-xl font-bold">{SETUP_TEXT[status.kind].title}</h1>
            <p className="text-sm leading-relaxed text-muted">{SETUP_TEXT[status.kind].body}</p>
            <p className="break-all rounded-lg bg-canvas px-3 py-2 font-mono text-xs text-[#3d4340]">{status.detail}</p>
          </div>
        )}
      </main>
    </div>
  );
}
