import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { checkinState, loadBookings } from "@/lib/queries";
import { shortDate, todayISO } from "@/lib/dates";
import { Chip, Empty, PageHeader } from "@/components/ui";
import { AddFeedForm, DeletePropertyButton, ManualBookingForm, PropertySettingsForm } from "../forms";
import { removeFeed, syncProperty } from "../actions";
import type { IcalFeed, Property, TaxRule } from "@/lib/types";

export const dynamic = "force-dynamic";

const SOURCE: Record<string, string> = { airbnb: "Airbnb", booking: "Booking.com", other: "Outro", manual: "Manual" };

export default async function CasaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: property } = await supabase
    .from("properties")
    .select("*, tax_rule:tourist_tax_rules(municipality, amount_per_night, verified), ical_feeds(*)")
    .eq("id", id)
    .single();
  if (!property) notFound();

  const [bookingsAll, { data: rules }, { data: cleaners }] = await Promise.all([
    loadBookings(supabase, { checkOutFrom: todayISO() }),
    supabase.from("tourist_tax_rules").select("*").order("municipality"),
    supabase.from("cleaners").select("id, name").order("name"),
  ]);
  const bookings = bookingsAll.filter((b) => b.property_id === id);
  const feeds = property.ical_feeds as IcalFeed[];

  return (
    <>
      <PageHeader
        eyebrow={`${property.municipality} · RNAL ${property.rnal || "—"}`}
        title={property.name}
        actions={
          feeds.length > 0 && (
            <form action={syncProperty}>
              <input type="hidden" name="property_id" value={id} />
              <button type="submit" className="btn-secondary">Sincronizar agora</button>
            </form>
          )
        }
      />

      {property.tax_rule && !property.tax_rule.verified && (
        <p className="rounded-xl border border-[#f3d9a6] bg-[#fff6e5] px-5 py-3 text-sm text-[#6b3f00]">
          A taxa de {property.tax_rule.municipality} ({Number(property.tax_rule.amount_per_night).toFixed(2)} €/noite) ainda não foi confirmada no regulamento municipal.
        </p>
      )}

      <section className="card flex flex-col gap-4 p-5">
        <div>
          <h2 className="text-[17px] font-semibold">Calendários</h2>
          <p className="mt-1 text-[13px] text-muted">Cola o link de exportação (iCal) de cada plataforma. As reservas são importadas automaticamente.</p>
        </div>
        {feeds.map((f) => (
          <div key={f.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-canvas px-4 py-3 text-sm">
            <div className="flex min-w-0 flex-col gap-0.5">
              <span className="font-semibold">{SOURCE[f.source]}</span>
              <span className="truncate text-xs text-muted">
                {f.last_error
                  ? `Erro: ${f.last_error}`
                  : f.last_synced_at
                    ? `Sincronizado ${new Date(f.last_synced_at).toLocaleString("pt-PT")}`
                    : "Ainda não sincronizado"}
              </span>
            </div>
            <form action={removeFeed}>
              <input type="hidden" name="feed_id" value={f.id} />
              <input type="hidden" name="property_id" value={id} />
              <button type="submit" className="text-[13px] font-semibold text-red-700 hover:underline">Remover</button>
            </form>
          </div>
        ))}
        <AddFeedForm propertyId={id} />
      </section>

      <section className="card overflow-hidden">
        <h2 className="px-5 py-4 text-[17px] font-semibold">Reservas atuais e futuras</h2>
        {bookings.length === 0 ? (
          <Empty>Sem reservas. Liga um calendário ou cria uma reserva manual.</Empty>
        ) : (
          <ul className="divide-y divide-[#ecedea] border-t border-[#ecedea]">
            {bookings.map((b) => {
              const ci = checkinState(b);
              return (
                <li key={b.id}>
                  <Link href={`/reservas/${b.id}`} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 text-sm hover:bg-canvas">
                    <span className="font-medium">{b.guests[0]?.full_name ?? b.guest_name ?? `Reserva ${SOURCE[b.source]}`}</span>
                    <span className="flex items-center gap-3">
                      <span className="whitespace-nowrap text-muted">{shortDate(b.check_in)} – {shortDate(b.check_out)}</span>
                      <Chip tone={ci.tone}>{ci.label}</Chip>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="card flex flex-col gap-4 p-5">
        <h2 className="text-[17px] font-semibold">Nova reserva manual</h2>
        <ManualBookingForm propertyId={id} />
      </section>

      <section className="card flex flex-col gap-4 p-5">
        <h2 className="text-[17px] font-semibold">Definições da casa</h2>
        <PropertySettingsForm property={property as Property} rules={(rules ?? []) as TaxRule[]} cleaners={cleaners ?? []} />
        <div className="border-t border-[#ecedea] pt-4">
          <DeletePropertyButton propertyId={id} name={property.name} />
        </div>
      </section>
    </>
  );
}
