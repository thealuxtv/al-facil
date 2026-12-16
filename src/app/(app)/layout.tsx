import { Sidebar } from "@/components/Sidebar";
import { isDemo } from "@/lib/demo/mode";
import { createClient } from "@/lib/supabase/server";

/** Verifica se as tabelas existem (o SQL de supabase/migrations foi corrido). */
async function databaseReady(): Promise<boolean> {
  if (isDemo) return true;
  const supabase = await createClient();
  const { error } = await supabase.from("tourist_tax_rules").select("id").limit(1);
  // PGRST205 / 42P01: a tabela não existe
  return !(error && (error.code === "PGRST205" || error.code === "42P01"));
}

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const ready = await databaseReady();
  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <Sidebar />
      <main className="min-w-0 flex-1 p-6 md:p-8">
        {isDemo && (
          <p className="mx-auto mb-6 max-w-6xl rounded-lg bg-[#e3ecfb] px-4 py-2.5 text-[13px] text-[#24477a]">
            <strong>Modo demonstração:</strong> dados fictícios em memória, que voltam ao início quando reinicias o servidor.
          </p>
        )}
        {ready ? (
          <div className="mx-auto flex max-w-6xl flex-col gap-6">{children}</div>
        ) : (
          <div className="card mx-auto flex max-w-2xl flex-col gap-3 p-6">
            <h1 className="text-xl font-bold">Falta criar as tabelas da base de dados</h1>
            <p className="text-sm leading-relaxed text-muted">
              A app ligou-se ao Supabase, mas as tabelas ainda não existem. No Supabase, abre o <strong>SQL Editor</strong>,
              cola o conteúdo de <code className="rounded bg-canvas px-1">supabase/migrations/0001_init.sql</code> e carrega em{" "}
              <strong>Run</strong>. Depois atualiza esta página.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
