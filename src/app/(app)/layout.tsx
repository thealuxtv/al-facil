import { Sidebar } from "@/components/Sidebar";
import { isDemo } from "@/lib/demo/mode";
import { createClient } from "@/lib/supabase/server";

type DbStatus = { ok: true } | { ok: false; kind: "missing" | "permission" | "other"; detail: string; file: string };

/** Verifica se as tabelas existem e se a app tem permissão para as ler. */
async function databaseStatus(): Promise<DbStatus> {
  if (isDemo) return { ok: true };
  const supabase = await createClient();
  // Uma tabela de cada ficheiro SQL, pela ordem em que devem ser corridos
  const checks: [string, string][] = [
    ["bookings", "0001_init.sql"],
    ["cleanings", "0003_limpezas_relatorios.sql"],
    ["guides", "0004_guia.sql"],
    ["message_templates", "0005_mensagens.sql"],
  ];
  for (const [table, file] of checks) {
    const { error } = await supabase.from(table).select("id").limit(1);
    if (!error) continue;
    const detail = `${error.code ?? "?"}: ${error.message}`;
    // PGRST205 / 42P01: a tabela não existe · 42501: sem permissão
    if (error.code === "PGRST205" || error.code === "42P01") return { ok: false, kind: "missing", detail, file };
    if (error.code === "42501") return { ok: false, kind: "permission", detail, file: "0002_grants.sql" };
    return { ok: false, kind: "other", detail, file };
  }
  // Colunas novas (migrações que só acrescentam colunas)
  const { error: colErr } = await supabase.from("bookings").select("guest_phone").limit(1);
  if (colErr && (colErr.code === "42703" || colErr.code === "PGRST204")) {
    return { ok: false, kind: "missing", detail: `${colErr.code}: ${colErr.message}`, file: "0007_whatsapp.sql" };
  }
  return { ok: true };
}

const SETUP_TEXT = {
  missing: {
    title: "Falta atualizar a base de dados",
    body: "No Supabase, abre o SQL Editor, cola o conteúdo deste ficheiro da pasta supabase/migrations e carrega em Run. Depois atualiza esta página:",
  },
  permission: {
    title: "A app não tem permissão para ler as tabelas",
    body: "No Supabase, abre o SQL Editor, cola o conteúdo deste ficheiro da pasta supabase/migrations e carrega em Run. Depois atualiza esta página:",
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
            {status.kind !== "other" && <p className="text-base font-bold">{status.file}</p>}
            <p className="break-all rounded-lg bg-canvas px-3 py-2 font-mono text-xs text-[#2e3850]">{status.detail}</p>
          </div>
        )}
      </main>
    </div>
  );
}
