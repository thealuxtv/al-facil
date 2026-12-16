import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { bookingTax, checkinState, loadBookings, sibaState } from "@/lib/queries";
import { addDays, formatEuro, shortDate, todayISO } from "@/lib/dates";
import { Chip, Empty, PageHeader, Stat } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function PainelPage() {
  const supabase = await createClient();
  const today = todayISO();
  const monthStart = today.slice(0, 8) + "01";

  const [upcoming, thisMonth, { count: propertyCount }] = await Promise.all([
    loadBookings(supabase, { checkOutFrom: today, checkInTo: addDays(today, 30) }),
    loadBookings(supabase, { checkInFrom: monthStart, checkInTo: addDays(monthStart, 31) }),
    supabase.from("properties").select("id", { count: "exact", head: true }),
  ]);

  const monthBookings = thisMonth.filter((b) => b.check_in.slice(0, 7) === today.slice(0, 7));
  const taxCents = monthBookings.reduce((s, b) => s + (bookingTax(b)?.totalCents ?? 0), 0);
  const pendingToday = upcoming.filter((b) => b.check_in <= today && !b.checkin_completed_at);
  const sibaPending = upcoming
    .flatMap((b) => b.guests)
    .filter((g) => g.siba && g.siba.status !== "sent").length;

  if (!propertyCount) {
    return (
      <>
        <PageHeader title="Bem-vindo ao AL Fácil" />
        <div className="card flex flex-col items-start gap-3 p-6">
          <p className="text-sm text-muted">Começa por adicionar a tua primeira casa e ligar o calendário do Airbnb ou do Booking.</p>
          <Link href="/casas/nova" className="btn">Adicionar casa</Link>
        </div>
      </>
    );
  }

  return (
    <>
      <PageHeader
        eyebrow={new Intl.DateTimeFormat("pt-PT", { weekday: "long", day: "numeric", month: "long" }).format(new Date())}
        title="Painel"
        actions={<Link href="/casas" className="btn">+ Reserva manual</Link>}
      />

      {pendingToday.length > 0 && (
        <section className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#f3d9a6] bg-[#fff6e5] px-5 py-4">
          <div>
            <p className="text-sm font-semibold text-[#6b3f00]">
              {pendingToday.length === 1 ? "1 reserva a chegar ainda sem check-in" : `${pendingToday.length} reservas a chegar ainda sem check-in`}
            </p>
            <p className="text-[13px] text-[#7a4a06]">{pendingToday.map((b) => b.property.name).join(" · ")}</p>
          </div>
          <Link href={`/reservas/${pendingToday[0].id}`} className="btn-secondary">Ver reserva</Link>
        </section>
      )}

      <section className="grid grid-cols-[repeat(auto-fit,minmax(190px,1fr))] gap-4">
        <Stat label="Reservas este mês" value={monthBookings.length} />
        <Stat label="Boletins SIBA por enviar" value={sibaPending} tone={sibaPending ? "amber" : undefined} />
        <Stat label="Taxa turística do mês" value={formatEuro(taxCents)} />
        <Stat label="Casas ativas" value={propertyCount} />
      </section>

      <section className="card overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4">
          <h2 className="text-[17px] font-semibold">Próximas chegadas (30 dias)</h2>
        </div>
        {upcoming.length === 0 ? (
          <Empty>Sem reservas nos próximos 30 dias.</Empty>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-sm">
              <thead className="bg-[#fafaf8] text-left text-xs text-muted">
                <tr>
                  <th className="px-5 py-3 font-semibold">Hóspede</th>
                  <th className="px-5 py-3 font-semibold">Casa</th>
                  <th className="px-5 py-3 font-semibold">Datas</th>
                  <th className="px-5 py-3 font-semibold">Check-in</th>
                  <th className="px-5 py-3 font-semibold">SIBA</th>
                  <th className="px-5 py-3 font-semibold">Taxa</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ecedea]">
                {upcoming.map((b) => {
                  const ci = checkinState(b);
                  const si = sibaState(b);
                  const tax = bookingTax(b);
                  return (
                    <tr key={b.id}>
                      <td className="px-5 py-3 font-medium">
                        <Link href={`/reservas/${b.id}`} className="hover:underline">
                          {b.guests[0]?.full_name ?? b.guest_name ?? "Reserva " + b.source}
                          {b.num_guests ? ` · ${b.num_guests}` : ""}
                        </Link>
                      </td>
                      <td className="px-5 py-3">{b.property.name}</td>
                      <td className="whitespace-nowrap px-5 py-3">{shortDate(b.check_in)} – {shortDate(b.check_out)}</td>
                      <td className="px-5 py-3"><Chip tone={ci.tone}>{ci.label}</Chip></td>
                      <td className="px-5 py-3"><Chip tone={si.tone}>{si.label}</Chip></td>
                      <td className="whitespace-nowrap px-5 py-3">
                        {tax ? formatEuro(tax.totalCents) + (tax.estimated ? "*" : "") : "—"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        {upcoming.some((b) => bookingTax(b)?.estimated) && (
          <p className="border-t border-[#ecedea] px-5 py-3 text-xs text-muted">* Valor estimado: ainda faltam dados de hóspedes.</p>
        )}
      </section>
    </>
  );
}
