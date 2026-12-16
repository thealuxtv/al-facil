import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { ensureCleanings } from "@/lib/cleanings";
import { formatEuro, shortDate, todayISO } from "@/lib/dates";
import { totals, yearlyReport, type ReportBooking, type ReportCost } from "@/lib/reports";
import { Empty, PageHeader, Stat } from "@/components/ui";
import { ExpenseForm } from "./ExpenseForm";
import { EXPENSE_CATEGORIES as CATEGORIES } from "@/lib/expenses";
import { deleteExpense } from "./actions";
import type { Expense } from "@/lib/types";

export const dynamic = "force-dynamic";

const MONTHS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
const pct = (v: number) => `${Math.round(v * 100)}%`;

export default async function RelatoriosPage({ searchParams }: { searchParams: Promise<{ ano?: string }> }) {
  const { ano } = await searchParams;
  const today = todayISO();
  const year = ano && /^\d{4}$/.test(ano) ? Number(ano) : Number(today.slice(0, 4));
  const from = `${year}-01-01`;
  const to = `${year}-12-31`;

  const supabase = await createClient();
  await ensureCleanings(supabase);
  const [{ data: properties }, { data: bookings }, { data: cleanings }, { data: expenses }] = await Promise.all([
    supabase.from("properties").select("id, name").order("created_at"),
    supabase.from("bookings").select("property_id, check_in, check_out, total_amount, platform_fee").eq("status", "confirmed").lte("check_in", to).gte("check_out", from),
    supabase.from("cleanings").select("property_id, date, price").gte("date", from).lte("date", to),
    supabase.from("expenses").select("*").gte("date", from).lte("date", to).order("date", { ascending: false }),
  ]);

  const props = properties ?? [];
  const bk = (bookings ?? []) as ReportBooking[];
  const cl: ReportCost[] = (cleanings ?? []).map((c) => ({ property_id: c.property_id, date: c.date, amount: Number(c.price) }));
  const ex = (expenses ?? []) as Expense[];
  const exCosts: ReportCost[] = ex.map((e) => ({ property_id: e.property_id, date: e.date, amount: Number(e.amount) }));

  const rows = yearlyReport(year, props.length, bk, cl, exCosts);
  const t = totals(rows);
  const maxRevenue = Math.max(1, ...rows.map((r) => r.revenue));
  const perProperty = props.map((p) => {
    const r = yearlyReport(year, 1, bk.filter((b) => b.property_id === p.id), cl.filter((c) => c.property_id === p.id), exCosts.filter((e) => e.property_id === p.id));
    return { ...p, t: totals(r) };
  });
  const propName = new Map(props.map((p) => [p.id, p.name]));

  return (
    <>
      <PageHeader
        eyebrow="Receita, custos e ocupação"
        title={`Relatórios de ${year}`}
        actions={
          <>
            <Link href={`/relatorios?ano=${year - 1}`} className="btn-secondary">← {year - 1}</Link>
            <Link href={`/relatorios?ano=${year + 1}`} className="btn-secondary">{year + 1} →</Link>
          </>
        }
      />

      {t.missingAmounts > 0 && (
        <p className="rounded-xl border border-[#f3d9a6] bg-[#fff6e5] px-5 py-3 text-sm text-[#6b3f00]">
          {t.missingAmounts} {t.missingAmounts === 1 ? "reserva não tem" : "reservas não têm"} o valor recebido preenchido. Abre cada reserva e preenche o valor e a comissão para os relatórios ficarem certos.
        </p>
      )}

      <section className="stat-strip">
        <Stat label="Receita" value={formatEuro(t.revenue)} />
        <Stat label="Lucro depois de custos" value={formatEuro(t.profit)} />
        <Stat label="Comissões das plataformas" value={formatEuro(t.fees)} />
        <Stat label="Ocupação média" value={pct(t.occupancy)} />
      </section>

      <section className="card flex flex-col gap-4 p-5">
        <h2 className="text-[17px] font-semibold">Receita por mês</h2>
        <div role="img" aria-label={`Receita mensal de ${year}`} className="grid h-52 grid-cols-12 items-end gap-2">
          {rows.map((r) => (
            <div key={r.month} className="flex h-full flex-col items-center justify-end gap-1.5">
              {r.revenue > 0 && <span className="text-[10px] font-semibold text-muted">{Math.round(r.revenue / 100)}€</span>}
              <div className="w-full rounded-t-md bg-brand" style={{ height: `${Math.max(r.revenue ? 2 : 0, (r.revenue / maxRevenue) * 150)}px` }} />
              <span className="text-[11px] text-muted">{MONTHS[r.month - 1]}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="card overflow-hidden">
        <h2 className="px-5 py-4 text-[17px] font-semibold">Por mês</h2>
        <div className="overflow-x-auto border-t border-[#eef1f6]">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="bg-[#f8fafc] text-left text-xs text-muted">
              <tr>
                <th className="px-5 py-3 font-semibold">Mês</th>
                <th className="px-5 py-3 font-semibold">Receita</th>
                <th className="px-5 py-3 font-semibold">Comissões</th>
                <th className="px-5 py-3 font-semibold">Limpezas</th>
                <th className="px-5 py-3 font-semibold">Despesas</th>
                <th className="px-5 py-3 font-semibold">Lucro</th>
                <th className="px-5 py-3 font-semibold">Ocupação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef1f6]">
              {rows.map((r) => (
                <tr key={r.month}>
                  <td className="px-5 py-2.5 font-medium capitalize">{MONTHS[r.month - 1]}</td>
                  <td className="px-5 py-2.5">{formatEuro(r.revenue)}</td>
                  <td className="px-5 py-2.5">{formatEuro(r.fees)}</td>
                  <td className="px-5 py-2.5">{formatEuro(r.cleanings)}</td>
                  <td className="px-5 py-2.5">{formatEuro(r.expenses)}</td>
                  <td className={`px-5 py-2.5 font-semibold ${r.profit < 0 ? "text-red-700" : ""}`}>{formatEuro(r.profit)}</td>
                  <td className="px-5 py-2.5">{pct(r.occupancy)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot className="border-t border-[#d5dbe6] bg-[#f8fafc] font-bold">
              <tr>
                <td className="px-5 py-3">Total</td>
                <td className="px-5 py-3">{formatEuro(t.revenue)}</td>
                <td className="px-5 py-3">{formatEuro(t.fees)}</td>
                <td className="px-5 py-3">{formatEuro(t.cleanings)}</td>
                <td className="px-5 py-3">{formatEuro(t.expenses)}</td>
                <td className="px-5 py-3">{formatEuro(t.profit)}</td>
                <td className="px-5 py-3">{pct(t.occupancy)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      {perProperty.length > 1 && (
        <section className="card overflow-hidden">
          <h2 className="px-5 py-4 text-[17px] font-semibold">Por casa</h2>
          <div className="overflow-x-auto border-t border-[#eef1f6]">
            <table className="w-full min-w-[640px] text-sm">
              <thead className="bg-[#f8fafc] text-left text-xs text-muted">
                <tr>
                  <th className="px-5 py-3 font-semibold">Casa</th>
                  <th className="px-5 py-3 font-semibold">Receita</th>
                  <th className="px-5 py-3 font-semibold">Custos</th>
                  <th className="px-5 py-3 font-semibold">Lucro</th>
                  <th className="px-5 py-3 font-semibold">Ocupação</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eef1f6]">
                {perProperty.map((p) => (
                  <tr key={p.id}>
                    <td className="px-5 py-3 font-medium">{p.name}</td>
                    <td className="px-5 py-3">{formatEuro(p.t.revenue)}</td>
                    <td className="px-5 py-3">{formatEuro(p.t.fees + p.t.cleanings + p.t.expenses)}</td>
                    <td className="px-5 py-3 font-semibold">{formatEuro(p.t.profit)}</td>
                    <td className="px-5 py-3">{pct(p.t.occupancy)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <section className="card flex flex-col gap-4 p-5">
        <h2 className="text-[17px] font-semibold">Despesas</h2>
        <ExpenseForm properties={props} today={today} />
        {ex.length === 0 ? (
          <Empty>Sem despesas registadas em {year}.</Empty>
        ) : (
          <ul className="divide-y divide-[#eef1f6] border-t border-[#eef1f6] text-sm">
            {ex.map((e) => (
              <li key={e.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <span>
                  <span className="font-medium">{shortDate(e.date)}</span> {propName.get(e.property_id)}, <span className="text-muted">{CATEGORIES[e.category]}</span>
                  {e.description ? <span className="text-muted">: {e.description}</span> : null}
                </span>
                <span className="flex items-center gap-4">
                  <span className="font-semibold">{formatEuro(Math.round(Number(e.amount) * 100))}</span>
                  <form action={deleteExpense}>
                    <input type="hidden" name="expense_id" value={e.id} />
                    <button type="submit" className="text-[13px] font-semibold text-red-700 hover:underline">Apagar</button>
                  </form>
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
