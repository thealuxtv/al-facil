import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { bookingTax, checkinState, loadBookings, sibaState } from "@/lib/queries";
import { addDays, formatEuro, shortDate, todayISO } from "@/lib/dates";
import { ensureCleanings } from "@/lib/cleanings";
import { Chip, Empty, PageHeader, Stat } from "@/components/ui";
import { SendMessage } from "@/components/SendMessage";
import { loadTodayMessages } from "@/lib/today-messages";
import { siteUrl } from "@/lib/site";

export const dynamic = "force-dynamic";

const SOURCE_LABEL: Record<string, string> = { airbnb: "Airbnb", booking: "Booking", manual: "manual", other: "" };

export default async function PainelPage() {
  const supabase = await createClient();
  const today = todayISO();
  const monthStart = today.slice(0, 8) + "01";

  await ensureCleanings(supabase);
  const [upcoming, thisMonth, { count: propertyCount }, { data: cleaningsToday }, todayMessages] = await Promise.all([
    loadBookings(supabase, { checkOutFrom: today, checkInTo: addDays(today, 30) }),
    loadBookings(supabase, { checkInFrom: monthStart, checkInTo: addDays(monthStart, 31) }),
    supabase.from("properties").select("id", { count: "exact", head: true }),
    supabase.from("cleanings").select("id, status, property:properties(name), cleaner:cleaners(name)").eq("date", today),
    siteUrl().then((base) => loadTodayMessages(supabase, base)),
  ]);
  const arrivals = upcoming.filter((b) => b.check_in === today);
  const departures = upcoming.filter((b) => b.check_out === today);
  type TodayCleaning = { id: string; status: string; property: { name: string } | null; cleaner: { name: string } | null };
  const cleanings = (cleaningsToday ?? []) as unknown as TodayCleaning[];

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
        actions={<Link href="/casas" className="btn">Nova reserva</Link>}
      />

      {pendingToday.length > 0 && (
        <section className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#f3d9a6] bg-[#fff6e5] px-5 py-4">
          <div>
            <p className="text-sm font-semibold text-[#6b3f00]">
              {pendingToday.length === 1 ? "1 reserva a chegar ainda sem check-in" : `${pendingToday.length} reservas a chegar ainda sem check-in`}
            </p>
            <p className="text-[13px] text-[#7a4a06]">{pendingToday.map((b) => b.property.name).join(", ")}</p>
          </div>
          <Link href={`/reservas/${pendingToday[0].id}`} className="btn-secondary">Ver reserva</Link>
        </section>
      )}

      <section className="stat-strip">
        <Stat label="Reservas este mês" value={monthBookings.length} />
        <Stat label="Boletins SIBA por enviar" value={sibaPending} tone={sibaPending ? "amber" : undefined} />
        <Stat label="Taxa turística do mês" value={formatEuro(taxCents)} />
        <Stat label="Casas ativas" value={propertyCount} />
      </section>

      {todayMessages.length > 0 && (
        <section className="card overflow-hidden">
          <div className="flex items-baseline justify-between gap-3 border-b border-line px-5 py-4">
            <h2 className="text-[17px] font-semibold">Mensagens para enviar hoje</h2>
            <Link href="/mensagens" className="text-[13px] text-brand hover:underline">Editar textos</Link>
          </div>
          <ul className="divide-y divide-[#eef1f6]">
            {todayMessages.map(({ booking: b, message: m, phone, lang }) => (
              <li key={b.id + m.kind} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium">{m.title}</p>
                  <p className="text-[13px] text-muted">
                    <Link href={`/reservas/${b.id}`} className="hover:underline">
                      {b.guests[0]?.full_name ?? b.guest_name ?? "Reserva " + SOURCE_LABEL[b.source]}, {b.property.name}
                    </Link>
                    {!phone && " (sem telemóvel)"}
                  </p>
                </div>
                <SendMessage bookingId={b.id} kind={m.kind} phone={phone} text={m.text[lang]} size="sm" />
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="flex flex-wrap items-start gap-6">
      <section className="card min-w-0 flex-[999_1_720px] overflow-hidden">
        <div className="flex items-baseline justify-between border-b border-line px-5 py-4">
          <h2 className="text-[17px] font-semibold">Próximas chegadas</h2>
          <span className="text-[13px] text-muted">30 dias</span>
        </div>
        {upcoming.length === 0 ? (
          <Empty>Sem reservas nos próximos 30 dias.</Empty>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-sm">
              <thead className="bg-[#f8fafc] text-left text-xs text-muted">
                <tr>
                  <th className="px-5 py-3 font-semibold">Hóspede</th>
                  <th className="px-5 py-3 font-semibold">Casa</th>
                  <th className="px-5 py-3 font-semibold">Datas</th>
                  <th className="px-5 py-3 font-semibold">Check-in</th>
                  <th className="px-5 py-3 font-semibold">SIBA</th>
                  <th className="px-5 py-3 font-semibold">Taxa</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eef1f6]">
                {upcoming.map((b) => {
                  const ci = checkinState(b);
                  const si = sibaState(b);
                  const tax = bookingTax(b);
                  return (
                    <tr key={b.id}>
                      <td className="whitespace-nowrap px-5 py-3 font-medium">
                        <Link href={`/reservas/${b.id}`} className="hover:underline">
                          {b.guests[0]?.full_name ?? b.guest_name ?? "Reserva " + SOURCE_LABEL[b.source]}
                          {b.num_guests ? <span className="font-normal text-muted"> ({b.num_guests})</span> : null}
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
          <p className="border-t border-[#eef1f6] px-5 py-3 text-xs text-muted">* Valor estimado: ainda faltam dados de hóspedes.</p>
        )}
      </section>

      <aside className="card flex min-w-0 flex-[1_1_280px] flex-col gap-4 p-5">
        <h2 className="text-[17px] font-semibold">Hoje</h2>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-x-8 gap-y-4">
        <div className="flex flex-col gap-1.5">
          <p className="text-[13px] font-medium text-muted">Entradas</p>
          {arrivals.length ? arrivals.map((b) => (
            <Link key={b.id} href={`/reservas/${b.id}`} className="flex justify-between gap-2 text-sm hover:underline">
              <span>{b.property.name}</span>
              <Chip tone={checkinState(b).tone}>{checkinState(b).label}</Chip>
            </Link>
          )) : <p className="text-sm text-muted">Nenhuma</p>}
        </div>
        <div className="flex flex-col gap-1.5">
          <p className="text-[13px] font-medium text-muted">Saídas</p>
          {departures.length ? departures.map((b) => (
            <Link key={b.id} href={`/reservas/${b.id}`} className="text-sm hover:underline">{b.property.name}</Link>
          )) : <p className="text-sm text-muted">Nenhuma</p>}
        </div>
        <div className="flex flex-col gap-1.5">
          <p className="text-[13px] font-medium text-muted">Limpezas</p>
          {cleanings.length ? cleanings.map((c) => (
            <Link key={c.id} href="/limpezas" className="flex justify-between gap-2 text-sm hover:underline">
              <span>{c.property?.name} <span className="text-muted">({c.cleaner?.name ?? "por atribuir"})</span></span>
              <Chip tone={c.status === "done" ? "green" : c.cleaner ? "blue" : "amber"}>{c.status === "done" ? "Feita" : "Agendada"}</Chip>
            </Link>
          )) : <p className="text-sm text-muted">Nenhuma</p>}
        </div>
        </div>
      </aside>
      </div>
    </>
  );
}
