"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { normalizePhone } from "@/lib/whatsapp";
import { KIND_INFO, MESSAGE_KINDS, type MessageKind } from "@/lib/messages";

export async function updateNumGuests(formData: FormData) {
  const id = String(formData.get("booking_id"));
  const n = Number(formData.get("num_guests"));
  if (!Number.isInteger(n) || n < 1 || n > 50) return;
  const supabase = await createClient();
  await supabase.from("bookings").update({ num_guests: n }).eq("id", id);
  revalidatePath(`/reservas/${id}`);
}

export async function setBookingStatus(formData: FormData) {
  const id = String(formData.get("booking_id"));
  const status = formData.get("status") === "cancelled" ? "cancelled" : "confirmed";
  const supabase = await createClient();
  await supabase.from("bookings").update({ status }).eq("id", id);
  revalidatePath(`/reservas/${id}`);
}

/** Marca como enviados os boletins dos hóspedes indicados (após envio manual no portal SIBA). */
export async function markSibaSent(formData: FormData) {
  const ids = formData.getAll("guest_id").map(String);
  if (!ids.length) return;
  const supabase = await createClient();
  await supabase
    .from("siba_bulletins")
    .update({ status: "sent", sent_at: new Date().toISOString(), error: null })
    .in("guest_id", ids);
  revalidatePath("/siba");
  const bookingId = formData.get("booking_id");
  if (bookingId) revalidatePath(`/reservas/${bookingId}`);
}

const money = (v: FormDataEntryValue | null) => {
  const s = String(v ?? "").trim().replace(",", ".");
  if (!s) return null;
  const n = Number(s);
  return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) / 100 : null;
};

/** Edita os dados da reserva. As datas só mudam nas reservas manuais (as outras vêm do calendário). */
export async function updateBooking(formData: FormData) {
  const id = String(formData.get("booking_id"));
  const supabase = await createClient();
  const { data: current } = await supabase.from("bookings").select("source").eq("id", id).single();
  if (!current) return;

  const update: Record<string, unknown> = {
    guest_name: String(formData.get("guest_name") ?? "").trim() || null,
    total_amount: money(formData.get("total_amount")),
    platform_fee: money(formData.get("platform_fee")),
  };
  const n = Number(formData.get("num_guests"));
  if (Number.isInteger(n) && n >= 1 && n <= 50) update.num_guests = n;

  if (current.source === "manual") {
    const ci = String(formData.get("check_in") ?? "");
    const co = String(formData.get("check_out") ?? "");
    if (/^\d{4}-\d{2}-\d{2}$/.test(ci) && /^\d{4}-\d{2}-\d{2}$/.test(co) && co > ci) {
      update.check_in = ci;
      update.check_out = co;
      // a limpeza acompanha a nova data de saída
      await supabase.from("cleanings").update({ date: co }).eq("booking_id", id).eq("status", "scheduled");
    }
  }
  await supabase.from("bookings").update(update).eq("id", id);
  revalidatePath(`/reservas/${id}`);
}

export async function deleteManualBooking(formData: FormData) {
  const id = String(formData.get("booking_id"));
  const supabase = await createClient();
  await supabase.from("bookings").delete().eq("id", id).eq("source", "manual");
  revalidatePath("/painel");
  redirect("/painel");
}

/** Guarda o telemóvel do hóspede principal (colado da app do Airbnb ou do Booking). */
export async function setGuestPhone(_: { error?: string; ok?: boolean }, formData: FormData): Promise<{ error?: string; ok?: boolean }> {
  const id = String(formData.get("booking_id"));
  const raw = String(formData.get("guest_phone") ?? "").trim();
  const phone = raw ? normalizePhone(raw) : null;
  if (raw && !phone) return { error: "Número inválido. Usa o formato +351 912 345 678." };
  const supabase = await createClient();
  const { error } = await supabase.from("bookings").update({ guest_phone: phone ? "+" + phone : null }).eq("id", id);
  if (error) return { error: "Não foi possível guardar. Tenta de novo." };
  revalidatePath(`/reservas/${id}`);
  revalidatePath("/painel");
  return { ok: true };
}

/** Regista no histórico uma mensagem enviada pelo WhatsApp do anfitrião (ou copiada). */
export async function logGuestMessage(input: { bookingId: string; kind: string; channel: "whatsapp" | "manual" }) {
  if (!MESSAGE_KINDS.includes(input.kind as MessageKind)) return;
  const supabase = await createClient();
  const [{ data: { user } }, { data: b }] = await Promise.all([
    supabase.auth.getUser(),
    supabase.from("bookings").select("id, guest_phone, property:properties(name)").eq("id", input.bookingId).maybeSingle(),
  ]);
  if (!user || !b) return;
  const property = (Array.isArray(b.property) ? b.property[0] : b.property) as { name: string } | null;
  await supabase.from("messages").insert({
    owner_id: user.id,
    booking_id: b.id,
    kind: input.kind,
    channel: input.channel,
    recipient: input.channel === "whatsapp" && b.guest_phone ? b.guest_phone : "conversa da plataforma",
    subject: `${KIND_INFO[input.kind as MessageKind].title} (${property?.name ?? "reserva"})`,
    status: "sent",
  });
  revalidatePath(`/reservas/${b.id}`);
  revalidatePath("/painel");
  revalidatePath("/mensagens");
}
