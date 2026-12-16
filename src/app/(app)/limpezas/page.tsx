import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { cleaningWindow, ensureCleanings } from "@/lib/cleanings";
import { addDays, formatEuro, shortDate, todayISO } from "@/lib/dates";
import { Chip, Empty, PageHeader, Stat } from "@/components/ui";
import { AssignCleaner } from "./forms";
import { setCleaningStatus } from "./actions";

export const dynamic = "force-dynamic";

type Row = {
  id: string;
  date: string;
  status: "scheduled" | "done";
  price: number;
  cleaner_id: string | null;
  property_id: string;
  property: { name: string; checkin_time: string; checkout_time: string };
};

const WEEKDAY = new Intl.DateTimeFormat("pt-PT", { weekday: "short", timeZone: "UTC" });

export default async function LimpezasPage() {
  const supabase = await createClient();
  await ensureCleanings(supabase);

  const today = todayISO();
  const until = addDays(today, 30);
  const monthStart = today.slice(0, 8) + "01";
  const [{ data: rows }, { data: cleaners }, { data: arrivals }, { data: monthRows }] = await Promise.all([
    supabase
      .from("cleanings")
      .select("id, date, status, price, cleaner_id, property_id, property:properties(name, checkin_time, checkout_time)")
      .gte("date", addDays(today, -1))
      .lte("date", until)
      .order("date"),
    supabase.from("cleaners").select("id, name").order("name"),
    supabase.from("bookings").select("property_id, check_in").eq("status", "confirmed").gte("check_in", addDays(today, -1)).lte("check_in", until),
    supabase.from("cleanings").select("price").gte("date", monthStart).lte("date", addDays(monthStart, 31)),
  ]);

  const list = (rows ?? []) as unknown as Row[];
  const arrivalSet = new Set((arrivals ?? []).map((a) => `${a.property_id}|${a.check_in}`));
  const unassigned = list.filter((r) => !r.cleaner_id && r.status === "scheduled").length;
  const monthCost = (monthRows ?? []).reduce((s, r) => s + Math.round(Number(r.price) * 100), 0);

  return (
    <>
      <PageHeader
        eyebrow="Criadas automaticamente no dia de cada saída"
        title="Limpezas"
        actions={<Link href="/limpezas/equipa" className="btn">Equipa e partilha</Link>}
      />

      <section className="grid grid-cols-[repeat(auto-fit,minmax(190px,1fr))] gap-4">
        <Stat label="Próximos 30 dias" value={list.filter((r) => r.status === "scheduled").length} />
        <Stat label="Por atribuir" value={unassigned} tone={unassigned ? "amber" : undefined} />
        <Stat label="Custo previsto este mês" value={formatEuro(monthCost)} />
      </section>

      {(cleaners ?? []).length === 0 && (
        <p className="rounded-xl border border-[#f3d9a6] bg-[#fff6e5] px-5 py-3 text-sm text-[#6b3f00]">
          Ainda não tens equipa. <Link href="/limpezas/equipa" className="font-semibold underline">Adiciona quem faz as limpezas</Link> para lhes atribuíres trabalho e partilhares a agenda.
        </p>
      )}

      <section className="card overflow-hidden">
        <h2 className="px-5 py-4 text-[17px] font-semibold">Agenda</h2>
        {list.length === 0 ? (
          <Empty>Sem limpezas nos próximos 30 dias. Aparecem sozinhas quando há reservas.</Empty>
        ) : (
          <div className="overflow-x-auto border-t border-[#ecedea]">
            <table className="w-full min-w-[720px] text-sm">
              <thead className="bg-[#fafaf8] text-left text-xs text-muted">
                <tr>
                  <th className="px-5 py-3 font-semibold">Dia</th>
                  <th className="px-5 py-3 font-semibold">Casa</th>
                  <th className="px-5 py-3 font-semibold">Janela</th>
                  <th className="px-5 py-3 font-semibold">Responsável</th>
                  <th className="px-5 py-3 font-semibold">Estado</th>
                  <th className="px-5 py-3 font-semibold">Valor</th>
                  <th className="px-5 py-3"><span className="sr-only">Ações</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ecedea]">
                {list.map((r) => {
                  const sameDay = arrivalSet.has(`${r.property_id}|${r.date}`);
                  const d = new Date(r.date + "T00:00:00Z");
                  return (
                    <tr key={r.id} className={r.date === today ? "bg-[#f7fbfa]" : ""}>
                      <td className="whitespace-nowrap px-5 py-3 font-medium">
                        {r.date === today ? "Hoje" : WEEKDAY.format(d)}, {shortDate(r.date)}
                      </td>
                      <td className="px-5 py-3">{r.property.name}</td>
                      <td className="px-5 py-3">
                        {cleaningWindow(r.property.checkout_time, r.property.checkin_time, sameDay)}
                      </td>
                      <td className="px-5 py-3">
                        <AssignCleaner cleaningId={r.id} cleanerId={r.cleaner_id} cleaners={cleaners ?? []} />
                      </td>
                      <td className="px-5 py-3">
                        {r.status === "done" ? <Chip tone="green">Feita</Chip> : sameDay ? <Chip tone="amber">Entrada no dia</Chip> : <Chip tone="blue">Agendada</Chip>}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3">{formatEuro(Math.round(Number(r.price) * 100))}</td>
                      <td className="px-5 py-3 text-right">
                        <form action={setCleaningStatus}>
                          <input type="hidden" name="cleaning_id" value={r.id} />
                          <input type="hidden" name="status" value={r.status === "done" ? "scheduled" : "done"} />
                          <button type="submit" className="whitespace-nowrap text-[13px] font-semibold text-brand hover:underline">
                            {r.status === "done" ? "Desfazer" : "Marcar feita"}
                          </button>
                        </form>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
      <p className="text-xs text-muted">O valor de cada limpeza e o responsável por defeito definem-se nas definições de cada casa.</p>
    </>
  );
}
