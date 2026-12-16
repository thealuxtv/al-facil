"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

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
