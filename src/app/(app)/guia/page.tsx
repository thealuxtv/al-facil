import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Chip, Empty, PageHeader } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function GuiaPage() {
  const supabase = await createClient();
  const [{ data: properties }, { data: guides }] = await Promise.all([
    supabase.from("properties").select("id, name, municipality").order("created_at"),
    supabase.from("guides").select("property_id, published, content"),
  ]);
  const byProperty = new Map((guides ?? []).map((g) => [g.property_id, g]));

  return (
    <>
      <PageHeader eyebrow="Escrito por ti, organizado e traduzido pela IA" title="Guia do hóspede" />
      {!properties?.length ? (
        <div className="card"><Empty>Adiciona uma casa para criares o guia.</Empty></div>
      ) : (
        <section className="grid grid-cols-[repeat(auto-fit,minmax(280px,1fr))] gap-4">
          {properties.map((p) => {
            const g = byProperty.get(p.id);
            return (
              <Link key={p.id} href={`/guia/${p.id}`} className="card flex flex-col gap-3 p-5 hover:border-brand">
                <div>
                  <h2 className="text-[17px] font-semibold">{p.name}</h2>
                  <p className="mt-1 text-[13px] text-muted">{p.municipality}</p>
                </div>
                <div>
                  {!g?.content ? <Chip tone="amber">Por criar</Chip> : g.published ? <Chip tone="green">Publicado</Chip> : <Chip tone="gray">Rascunho</Chip>}
                </div>
              </Link>
            );
          })}
        </section>
      )}
    </>
  );
}
