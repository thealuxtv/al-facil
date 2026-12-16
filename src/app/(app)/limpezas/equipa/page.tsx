import { headers } from "next/headers";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Empty, PageHeader } from "@/components/ui";
import { CopyLink } from "@/components/CopyLink";
import { AddCleanerForm } from "../forms";
import { removeCleaner } from "../actions";
import type { Cleaner } from "@/lib/types";

export const dynamic = "force-dynamic";

async function siteUrl() {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL;
  const h = await headers();
  return `${h.get("x-forwarded-proto") ?? "https"}://${h.get("host")}`;
}

export default async function EquipaPage() {
  const supabase = await createClient();
  const { data } = await supabase.from("cleaners").select("id, name, phone, access_token").order("name");
  const cleaners = (data ?? []) as Cleaner[];
  const base = await siteUrl();

  return (
    <>
      <div className="flex flex-col gap-2">
        <Link href="/limpezas" className="text-[13px] font-semibold text-brand hover:underline">← Voltar às limpezas</Link>
        <PageHeader eyebrow="Cada pessoa vê a sua agenda num link próprio, sem conta" title="Equipa de limpeza" />
      </div>

      <section className="card flex flex-col gap-4 p-5">
        <h2 className="text-[17px] font-semibold">Adicionar</h2>
        <AddCleanerForm />
      </section>

      <section className="card overflow-hidden">
        <h2 className="px-5 py-4 text-[17px] font-semibold">Equipa</h2>
        {cleaners.length === 0 ? (
          <Empty>Ainda não há ninguém na equipa.</Empty>
        ) : (
          <ul className="divide-y divide-[#eef1f6] border-t border-[#eef1f6]">
            {cleaners.map((c) => (
              <li key={c.id} className="flex flex-col gap-3 px-5 py-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-soft font-bold text-brand">
                      {c.name.slice(0, 1).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-semibold">{c.name}</p>
                      {c.phone && <p className="text-[13px] text-muted">{c.phone}</p>}
                    </div>
                  </div>
                  <form action={removeCleaner}>
                    <input type="hidden" name="cleaner_id" value={c.id} />
                    <button type="submit" className="text-[13px] font-semibold text-red-700 hover:underline">Remover</button>
                  </form>
                </div>
                <div className="max-w-xl">
                  <CopyLink url={`${base}/e/${c.access_token}`} label="Copiar link da agenda" />
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
