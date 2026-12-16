"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export type SettingsState = { error?: string; ok?: string };

export async function saveSettings(_: SettingsState, formData: FormData): Promise<SettingsState> {
  const email = String(formData.get("notify_email") ?? "").trim();
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "Email inválido." };
  const row = {
    notify_email: email || null,
    notify_checkin: formData.get("notify_checkin") === "on",
    daily_digest: formData.get("daily_digest") === "on",
    updated_at: new Date().toISOString(),
  };
  const supabase = await createClient();
  const { data: existing } = await supabase.from("owner_settings").select("owner_id").maybeSingle();
  const { error } = existing
    ? await supabase.from("owner_settings").update(row).eq("owner_id", existing.owner_id)
    : await supabase.from("owner_settings").insert(row);
  if (error) return { error: error.message };
  revalidatePath("/definicoes");
  return { ok: "Definições guardadas." };
}
