import type { SupabaseClient } from "@supabase/supabase-js";
import { addDays, todayISO } from "./dates";
import { loadBookings, type BookingRow } from "./queries";
import { dueToday, guestLang, planMessages, type PlannedMessage } from "./guest-messages";
import { normalizePhone } from "./whatsapp";
import type { MsgLang } from "./messages";

export type TodayItem = { booking: BookingRow; message: PlannedMessage; phone: string | null; lang: MsgLang };

/** Todas as mensagens que tocam hoje, em todas as reservas do anfitrião. */
export async function loadTodayMessages(supabase: SupabaseClient, base: string): Promise<TodayItem[]> {
  const today = todayISO();
  const bookings = await loadBookings(supabase, { checkOutFrom: addDays(today, -4), checkInTo: addDays(today, 30) });
  if (!bookings.length) return [];
  const ids = bookings.map((b) => b.id);
  const propertyIds = [...new Set(bookings.map((b) => b.property_id))];
  const [{ data: templates }, { data: sent }, { data: guides }, { data: props }] = await Promise.all([
    supabase.from("message_templates").select("kind, enabled, body_pt, body_en"),
    supabase.from("messages").select("booking_id, kind, created_at").in("booking_id", ids).eq("status", "sent"),
    supabase.from("guides").select("property_id, public_token, published").in("property_id", propertyIds),
    supabase.from("properties").select("id, checkin_time, checkout_time").in("id", propertyIds),
  ]);
  const guideOf = new Map((guides ?? []).filter((g) => g.published).map((g) => [g.property_id, g.public_token as string]));
  const timesOf = new Map((props ?? []).map((p) => [p.id, p]));

  const items: TodayItem[] = [];
  for (const b of bookings) {
    const t = timesOf.get(b.property_id);
    const plan = planMessages(
      { ...b, property: { ...b.property, checkin_time: t?.checkin_time, checkout_time: t?.checkout_time } },
      {
        templates: templates ?? [],
        base,
        guideToken: guideOf.get(b.property_id) ?? null,
        sent: (sent ?? []).filter((s) => s.booking_id === b.id),
      },
    );
    const phone = normalizePhone(b.guest_phone);
    const lang = guestLang(b);
    for (const m of dueToday(plan, today)) items.push({ booking: b, message: m, phone, lang });
  }
  return items;
}
