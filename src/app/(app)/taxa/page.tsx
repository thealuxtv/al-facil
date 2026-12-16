import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { bookingTax, loadBookings } from "@/lib/queries";
import { formatEuro, shortDate, todayISO } from "@/lib/dates";
import { Chip, Empty, PageHeader } from "@/components/ui";

export const dynamic = "force-dynamic";

function monthBounds(month: string) {
  const [y, m] = month.split("-").map(Number);
  const last = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return { from: `${month}-01`, to: `${month}-${String(last).padStart(2, "0")}` };
}
function shiftMonth(month: string, delta: number) {
  const [y, m] = month.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + delta, 1));
  return d.toISOString().slice(0, 7);
}

export default async function TaxaPage({ searchParams }: { searchParams: Promise<{ mes?: string }> }) {
  const { mes } = await searchParams;
  const month = mes && /^\d{4}-\d{2}$/.test(mes) ? mes : todayISO().slice(0, 7);
  const { from, to } = monthBounds(month);
  const label = new Intl.DateTimeFormat("pt-PT", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(from + "T00:00:00Z"));

  const supabase = await createClient();
  // A taxa é atribuída ao mês da entrada do hóspede.
  const bookings = (await loadBookings(supabase, { checkInFrom: from, checkInTo: to })).filter((b) => b.property.tax_rule);

  type Group = { municipality: string; bookings: number; guestNights: number; exempt: number; cents: number; estimated: boolean };
  const groups = new Map<string, Group>();
  for (const b of bookings) {
    const tax = bookingTax(b)!;
    const key = b.property.tax_rule!.municipality;
    const g = groups.get(key) ?? { municipality: key, bookings: 0, guestNights: 0, exempt: 0, cents: 0, estimated: false };
    g.bookings += 1;
    g.guestNights += tax.taxableGuests * tax.taxableNights;
    g.exempt += tax.exemptGuests;
    g.cents += tax.totalCents;
    g.estimated ||= tax.estimated;
    groups.set(key, g);
  }
  const rows = [...groups.values()].sort((a, b) => a.municipality.localeCompare(b.municipality));
  const total = rows.reduce((s, r) => s + r.cents, 0);

  return (
    <>
      <PageHeader
        eyebrow="Declaração mensal por município"
        title={`Taxa turística de ${label}`}
        actions={
          <>
            <Link href={`/taxa?mes=${shiftMonth(month, -1)}`} className="btn-secondary">← Mês anterior</Link>
            <Link href={`/taxa?mes=${shiftMonth(month, 1)}`} className="btn-secondary">Mês seguinte →</Link>
          </>
        }
      />

      <section className="card overflow-hidden">
        <h2 className="px-5 py-4 text-[17px] font-semibold">Resumo por município</h2>
        {rows.length === 0 ? (
          <Empty>Sem reservas com taxa turística neste mês.</Empty>
        ) : (
          <div className="overflow-x-auto border-t border-[#eef1f6]">
            <table className="w-full min-w-[600px] text-sm">
              <thead className="bg-[#f8fafc] text-left text-xs text-muted">
                <tr>
                  <th className="px-5 py-3 font-semibold">Município</th>
                  <th className="px-5 py-3 font-semibold">Reservas</th>
                  <th className="px-5 py-3 font-semibold">Dormidas sujeitas</th>
                  <th className="px-5 py-3 font-semibold">Hóspedes isentos</th>
                  <th className="px-5 py-3 font-semibold">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eef1f6]">
                {rows.map((r) => (
                  <tr key={r.municipality}>
                    <td className="px-5 py-3 font-medium">{r.municipality}</td>
                    <td className="px-5 py-3">{r.bookings}</td>
                    <td className="px-5 py-3">{r.guestNights}</td>
                    <td className="px-5 py-3">{r.exempt}</td>
                    <td className="whitespace-nowrap px-5 py-3 font-semibold">
                      {formatEuro(r.cents)} {r.estimated && <Chip tone="amber">estimado</Chip>}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="border-t border-[#d5dbe6] bg-[#f8fafc]">
                <tr>
                  <td className="px-5 py-3 font-bold" colSpan={4}>Total</td>
                  <td className="whitespace-nowrap px-5 py-3 font-bold">{formatEuro(total)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </section>

      {bookings.length > 0 && (
        <section className="card overflow-hidden">
          <h2 className="px-5 py-4 text-[17px] font-semibold">Reservas do mês</h2>
          <ul className="divide-y divide-[#eef1f6] border-t border-[#eef1f6] text-sm">
            {bookings.map((b) => {
              const tax = bookingTax(b)!;
              return (
                <li key={b.id}>
                  <Link href={`/reservas/${b.id}`} className="flex flex-wrap justify-between gap-3 px-5 py-3 hover:bg-canvas">
                    <span>{b.property.name} · {shortDate(b.check_in)} – {shortDate(b.check_out)}</span>
                    <span className="font-semibold">{formatEuro(tax.totalCents)}{tax.estimated ? "*" : ""}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}
      <p className="text-xs text-muted">
        * Estimado: faltam dados de hóspedes. Confirma sempre os valores e isenções no regulamento de cada município antes de declarar.
      </p>
    </>
  );
}
