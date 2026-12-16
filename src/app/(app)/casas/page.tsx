import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { loadBookings } from "@/lib/queries";
import { addDays, todayISO } from "@/lib/dates";
import { Chip, Empty, PageHeader } from "@/components/ui";
import { OccupancyGrid } from "@/components/OccupancyGrid";

export const dynamic = "force-dynamic";

const SOURCE: Record<string, string> = { airbnb: "Airbnb", booking: "Booking", other: "Calendário" };

export default async function CasasPage({ searchParams }: { searchParams: Promise<{ de?: string }> }) {
  const { de } = await searchParams;
  const today = todayISO();
  const start = de && /^\d{4}-\d{2}-\d{2}$/.test(de) ? de : today;
  const DAYS = 14;

  const supabase = await createClient();
  const [{ data: properties, error }, bookings] = await Promise.all([
    supabase
      .from("properties")
      .select("id, name, municipality, rnal, max_guests, ical_feeds(id, source, last_error, last_synced_at)")
      .order("created_at"),
    loadBookings(supabase, { checkOutFrom: addDays(start, 1), checkInTo: addDays(start, DAYS - 1) }),
  ]);
  if (error) throw error;

  return (
    <>
      <PageHeader
        eyebrow={`${properties?.length ?? 0} ${properties?.length === 1 ? "casa ativa" : "casas ativas"}`}
        title="Casas e calendários"
        actions={<Link href="/casas/nova" className="btn">+ Adicionar casa</Link>}
      />
      {!properties?.length ? (
        <div className="card"><Empty>Ainda não tens casas.</Empty></div>
      ) : (
        <>
          <section className="grid grid-cols-[repeat(auto-fit,minmax(300px,1fr))] gap-4">
            {properties.map((p) => (
              <div key={p.id} className="card flex flex-col gap-3 p-5">
                <div>
                  <Link href={`/casas/${p.id}`} className="text-[17px] font-semibold hover:underline">{p.name}</Link>
                  <p className="mt-1 text-[13px] text-muted">{p.municipality} · RNAL {p.rnal || "—"} · até {p.max_guests} hóspedes</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {p.ical_feeds.length === 0 && <Chip tone="amber">Sem calendário ligado</Chip>}
                  {p.ical_feeds.map((f) => (
                    <Chip key={f.id} tone={f.last_error ? "red" : "green"}>
                      {SOURCE[f.source]} {f.last_error ? "com erro" : "sincronizado"}
                    </Chip>
                  ))}
                </div>
                <div className="flex flex-wrap gap-4 text-[13px] font-semibold">
                  <Link href={`/casas/${p.id}`} className="text-brand hover:underline">Reservas e definições</Link>
                  <Link href={`/guia/${p.id}`} className="text-brand hover:underline">Guia do hóspede</Link>
                </div>
              </div>
            ))}
          </section>

          <section className="card flex flex-col gap-4 p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-[17px] font-semibold">Ocupação · próximos {DAYS} dias</h2>
              <div className="flex gap-2">
                <Link href={`/casas?de=${addDays(start, -DAYS)}`} className="btn-secondary px-3 py-1.5">←</Link>
                {start !== today && <Link href="/casas" className="btn-secondary px-3 py-1.5">Hoje</Link>}
                <Link href={`/casas?de=${addDays(start, DAYS)}`} className="btn-secondary px-3 py-1.5">→</Link>
              </div>
            </div>
            <OccupancyGrid
              start={start}
              days={DAYS}
              properties={properties.map((p) => ({ id: p.id, name: p.name }))}
              bookings={bookings.map((b) => ({
                id: b.id,
                property_id: b.property_id,
                check_in: b.check_in,
                check_out: b.check_out,
                source: b.source,
                label: (b.guests[0]?.full_name ?? b.guest_name ?? "Reserva") + (b.num_guests ? ` · ${b.num_guests}` : ""),
              }))}
            />
          </section>
        </>
      )}
    </>
  );
}
