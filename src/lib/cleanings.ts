import type { SupabaseClient } from "@supabase/supabase-js";
import { addDays, todayISO } from "./dates";

type B = { id: string; property_id: string; check_in: string; check_out: string; status: string };
type P = { id: string; cleaning_price: number; default_cleaner_id: string | null };
type C = { id: string; booking_id: string | null; status: string };

export type CleaningPlan = {
  create: { property_id: string; booking_id: string; date: string; price: number; cleaner_id: string | null }[];
  remove: string[];
};

/**
 * Decide que limpezas criar e apagar (função pura, testada):
 * - cada reserva confirmada tem uma limpeza no dia da saída;
 * - limpezas por fazer de reservas canceladas são apagadas.
 */
export function planCleanings(bookings: B[], properties: P[], existing: C[]): CleaningPlan {
  const props = new Map(properties.map((p) => [p.id, p]));
  const byBooking = new Map(existing.filter((c) => c.booking_id).map((c) => [c.booking_id as string, c]));
  const plan: CleaningPlan = { create: [], remove: [] };
  for (const b of bookings) {
    const c = byBooking.get(b.id);
    if (b.status === "confirmed" && !c) {
      const p = props.get(b.property_id);
      plan.create.push({
        property_id: b.property_id,
        booking_id: b.id,
        date: b.check_out,
        price: Number(p?.cleaning_price ?? 0),
        cleaner_id: p?.default_cleaner_id ?? null,
      });
    }
    if (b.status === "cancelled" && c && c.status === "scheduled") plan.remove.push(c.id);
  }
  return plan;
}

/** Cria/apaga limpezas das reservas recentes e futuras. Com o cliente do utilizador, só toca nas casas dele (RLS). */
export async function ensureCleanings(supabase: SupabaseClient): Promise<void> {
  const from = addDays(todayISO(), -1);
  const [{ data: bookings }, { data: properties }, { data: existing }] = await Promise.all([
    supabase.from("bookings").select("id, property_id, check_in, check_out, status").gte("check_out", from),
    supabase.from("properties").select("id, cleaning_price, default_cleaner_id"),
    supabase.from("cleanings").select("id, booking_id, status").gte("date", from),
  ]);
  const plan = planCleanings((bookings ?? []) as B[], (properties ?? []) as P[], (existing ?? []) as C[]);
  if (plan.create.length) await supabase.from("cleanings").insert(plan.create);
  if (plan.remove.length) await supabase.from("cleanings").delete().in("id", plan.remove);
}

/** Texto da janela de limpeza: da saída até à entrada seguinte (se houver no mesmo dia). */
export function cleaningWindow(
  checkoutTime: string,
  checkinTime: string,
  sameDayArrival: boolean,
): string {
  const out = checkoutTime.slice(0, 5);
  return sameDayArrival ? `${out} – ${checkinTime.slice(0, 5)}` : `a partir das ${out} · sem entrada no dia`;
}
