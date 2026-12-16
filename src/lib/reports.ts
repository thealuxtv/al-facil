import { nightsBetween, parseDay } from "./dates";

export type ReportBooking = {
  property_id: string;
  check_in: string;
  check_out: string;
  total_amount: number | null;
  platform_fee: number | null;
};
export type ReportCost = { property_id: string; date: string; amount: number };

export type MonthRow = {
  month: number; // 1-12
  revenue: number;
  fees: number;
  cleanings: number;
  expenses: number;
  profit: number;
  bookedNights: number;
  availableNights: number;
  occupancy: number; // 0-1
  missingAmounts: number;
};

const toCents = (v: number | null | undefined) => Math.round(Number(v ?? 0) * 100);

function daysInMonth(year: number, month: number) {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

/** Noites de uma reserva que caem dentro de um mês. */
export function nightsInMonth(checkIn: string, checkOut: string, year: number, month: number): number {
  const start = Date.UTC(year, month - 1, 1);
  const end = Date.UTC(year, month, 1);
  const a = Math.max(parseDay(checkIn), start);
  const b = Math.min(parseDay(checkOut), end);
  return Math.max(0, Math.round((b - a) / 86_400_000));
}

/**
 * Relatório anual por mês (valores em cêntimos).
 * A receita e as comissões contam no mês da entrada; a ocupação reparte as noites pelos meses.
 */
export function yearlyReport(
  year: number,
  propertyCount: number,
  bookings: ReportBooking[],
  cleanings: ReportCost[],
  expenses: ReportCost[],
): MonthRow[] {
  const rows: MonthRow[] = [];
  for (let m = 1; m <= 12; m++) {
    const key = `${year}-${String(m).padStart(2, "0")}`;
    const inMonth = bookings.filter((b) => b.check_in.startsWith(key));
    const revenue = inMonth.reduce((s, b) => s + toCents(b.total_amount), 0);
    const fees = inMonth.reduce((s, b) => s + toCents(b.platform_fee), 0);
    const cl = cleanings.filter((c) => c.date.startsWith(key)).reduce((s, c) => s + toCents(c.amount), 0);
    const ex = expenses.filter((e) => e.date.startsWith(key)).reduce((s, e) => s + toCents(e.amount), 0);
    const bookedNights = bookings.reduce((s, b) => s + nightsInMonth(b.check_in, b.check_out, year, m), 0);
    const availableNights = propertyCount * daysInMonth(year, m);
    rows.push({
      month: m,
      revenue,
      fees,
      cleanings: cl,
      expenses: ex,
      profit: revenue - fees - cl - ex,
      bookedNights,
      availableNights,
      occupancy: availableNights ? Math.min(1, bookedNights / availableNights) : 0,
      missingAmounts: inMonth.filter((b) => b.total_amount === null).length,
    });
  }
  return rows;
}

export function totals(rows: MonthRow[]) {
  const sum = (k: keyof MonthRow) => rows.reduce((s, r) => s + (r[k] as number), 0);
  const booked = sum("bookedNights");
  const avail = sum("availableNights");
  return {
    revenue: sum("revenue"),
    fees: sum("fees"),
    cleanings: sum("cleanings"),
    expenses: sum("expenses"),
    profit: sum("profit"),
    occupancy: avail ? booked / avail : 0,
    missingAmounts: sum("missingAmounts"),
  };
}

export { nightsBetween };
