import type { SupabaseClient } from "@supabase/supabase-js";
import { calculateTouristTax, type TaxResult } from "./tourist-tax";
import { needsSiba } from "./countries";
import { todayISO } from "./dates";
import type { Booking, Guest, SibaBulletin, TaxRule } from "./types";

export type GuestRow = Guest & { siba: SibaBulletin | null };
export type BookingRow = Booking & {
  property: { id: string; name: string; municipality: string; rnal: string | null; tax_rule: TaxRule | null };
  guests: GuestRow[];
};

export const BOOKING_SELECT =
  "*, property:properties(id, name, municipality, rnal, tax_rule:tourist_tax_rules(*)), guests(*, siba:siba_bulletins(*))";

/** O PostgREST devolve objeto ou lista consoante a relação: normalizamos. */
export function normalize(raw: unknown): BookingRow {
  const b = raw as BookingRow & { guests: (Guest & { siba: SibaBulletin | SibaBulletin[] | null })[] };
  return {
    ...b,
    guests: (b.guests ?? []).map((g) => ({ ...g, siba: Array.isArray(g.siba) ? (g.siba[0] ?? null) : g.siba })),
  };
}

export async function loadBookings(
  supabase: SupabaseClient,
  opts: { checkInFrom?: string; checkInTo?: string; checkOutFrom?: string; includeCancelled?: boolean; limit?: number },
): Promise<BookingRow[]> {
  let q = supabase.from("bookings").select(BOOKING_SELECT).order("check_in");
  if (opts.checkInFrom) q = q.gte("check_in", opts.checkInFrom);
  if (opts.checkInTo) q = q.lte("check_in", opts.checkInTo);
  if (opts.checkOutFrom) q = q.gte("check_out", opts.checkOutFrom);
  if (!opts.includeCancelled) q = q.eq("status", "confirmed");
  if (opts.limit) q = q.limit(opts.limit);
  const { data, error } = await q;
  if (error) throw error;
  return (data ?? []).map(normalize);
}

export type CheckinState = { label: string; tone: "green" | "amber" | "blue" };
export function checkinState(b: BookingRow): CheckinState {
  if (b.checkin_completed_at) return { label: "Recebido", tone: "green" };
  if (b.check_in <= todayISO()) return { label: "Pendente", tone: "amber" };
  return { label: "Por preencher", tone: "blue" };
}

export type SibaState = { label: string; tone: "green" | "amber" | "gray" | "red" };
export function sibaState(b: BookingRow): SibaState {
  if (!b.guests.length) return { label: "A aguardar", tone: "gray" };
  const foreign = b.guests.filter((g) => needsSiba(g.nationality));
  if (!foreign.length) return { label: "Não aplicável", tone: "gray" };
  if (foreign.some((g) => g.siba?.status === "error")) return { label: "Com erro", tone: "red" };
  if (foreign.every((g) => g.siba?.status === "sent")) return { label: "Enviado", tone: "green" };
  return { label: "Por enviar", tone: "amber" };
}

export function bookingTax(b: BookingRow): TaxResult | null {
  const rule = b.property.tax_rule;
  if (!rule) return null;
  return calculateTouristTax(
    { amount_per_night: Number(rule.amount_per_night), max_nights: rule.max_nights, exempt_age_up_to: rule.exempt_age_up_to },
    b,
    b.guests,
  );
}
