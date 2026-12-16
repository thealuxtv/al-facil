"use server";

import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { needsSiba } from "@/lib/countries";
import { notifyCheckin } from "@/lib/notify";
import { normalizePhone } from "@/lib/whatsapp";

const iso2 = z.string().regex(/^[A-Z]{2}$/);
const guestSchema = z.object({
  full_name: z.string().trim().min(2).max(120),
  nationality: iso2,
  birth_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  document_type: z.enum(["passport", "id_card", "other"]),
  document_number: z.string().trim().min(3).max(40),
  document_country: iso2,
  residence_country: iso2,
  email: z.string().trim().email().max(200).optional().or(z.literal("")),
  phone: z.string().trim().max(30).optional().or(z.literal("")),
});
const payloadSchema = z.object({
  guests: z.array(guestSchema).min(1).max(50),
  consent: z.literal(true),
});

/** O telemóvel fica na reserva (bookings.guest_phone), não na tabela de hóspedes. */
function omitPhone<T extends { phone?: string }>(g: T): Omit<T, "phone"> {
  const copy = { ...g };
  delete copy.phone;
  return copy;
}

export type CheckinResult = { ok: true } | { ok: false; error: "invalid" | "closed" | "server" };

export async function submitCheckin(token: string, payload: unknown): Promise<CheckinResult> {
  const parsed = payloadSchema.safeParse(payload);
  if (!parsed.success || !/^[a-f0-9]{36}$/.test(token)) return { ok: false, error: "invalid" };

  const supabase = createAdminClient();
  const { data: booking } = await supabase
    .from("bookings")
    .select("id, status, num_guests, guest_phone, checkin_completed_at, property:properties(max_guests)")
    .eq("checkin_token", token)
    .single();
  if (!booking || booking.status !== "confirmed" || booking.checkin_completed_at) return { ok: false, error: "closed" };

  const prop = (Array.isArray(booking.property) ? booking.property[0] : booking.property) as { max_guests: number } | null;
  if (prop && parsed.data.guests.length > prop.max_guests) return { ok: false, error: "invalid" };

  const today = new Date().toISOString().slice(0, 10);
  if (parsed.data.guests.some((g) => g.birth_date > today)) return { ok: false, error: "invalid" };

  const consentAt = new Date().toISOString();
  const leadPhone = normalizePhone(parsed.data.guests[0].phone);
  const { data: inserted, error } = await supabase
    .from("guests")
    .insert(parsed.data.guests.map((g, i) => ({ ...omitPhone(g), email: i === 0 && g.email ? g.email : null, booking_id: booking.id, consent_at: consentAt })))
    .select("id, nationality");
  if (error || !inserted) return { ok: false, error: "server" };

  const bulletins = inserted.filter((g) => needsSiba(g.nationality)).map((g) => ({ guest_id: g.id }));
  if (bulletins.length) {
    const { error: bErr } = await supabase.from("siba_bulletins").insert(bulletins);
    if (bErr) return { ok: false, error: "server" };
  }

  await supabase
    .from("bookings")
    .update({
      checkin_completed_at: consentAt,
      num_guests: Math.max(booking.num_guests ?? 0, parsed.data.guests.length),
      // O telemóvel dado pelo hóspede prevalece sobre o que o anfitrião tenha colado
      ...(leadPhone ? { guest_phone: "+" + leadPhone } : {}),
    })
    .eq("id", booking.id);

  // Aviso ao proprietário (uma falha no email não afeta o check-in)
  try {
    await notifyCheckin(supabase, booking.id);
  } catch {
    /* ignorado */
  }

  return { ok: true };
}
