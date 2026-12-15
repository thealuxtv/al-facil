"use server";

import { revalidatePath } from "next/cache";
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
