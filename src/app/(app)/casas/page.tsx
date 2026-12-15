import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Chip, Empty, PageHeader } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function CasasPage() {
  const supabase = await createClient();
  const { data: properties, error } = await supabase
    .from("properties")
    .select("id, name, municipality, rnal, max_guests, ical_feeds(id, source, last_error)")
    .order("created_at");
  if (error) throw error;

  return (
    <>
      <PageHeader title="Casas e calendários" actions={<Link href="/casas/nova" className="btn">+ Adicionar casa</Link>} />
      {!properties?.length ? (
        <div className="card"><Empty>Ainda não tens casas.</Empty></div>
      ) : (
        <section className="grid grid-cols-[repeat(auto-fit,minmax(300px,1fr))] gap-4">
          {properties.map((p) => (
            <Link key={p.id} href={`/casas/${p.id}`} className="card flex flex-col gap-3 p-5 hover:border-brand">
              <div>
                <h2 className="text-[17px] font-semibold">{p.name}</h2>
                <p className="mt-1 text-[13px] text-muted">{p.municipality} · RNAL {p.rnal || "—"} · até {p.max_guests} hóspedes</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {p.ical_feeds.length === 0 && <Chip tone="amber">Sem calendário ligado</Chip>}
                {p.ical_feeds.map((f) => (
                  <Chip key={f.id} tone={f.last_error ? "red" : "green"}>
                    {f.source === "airbnb" ? "Airbnb" : f.source === "booking" ? "Booking" : "Calendário"} {f.last_error ? "com erro" : "ligado"}
                  </Chip>
                ))}
              </div>
            </Link>
          ))}
        </section>
      )}
    </>
  );
}
