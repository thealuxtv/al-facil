"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isDemo } from "@/lib/demo/mode";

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

/** Apaga a conta e, por cascata na base de dados, casas, reservas, hóspedes, limpezas e mensagens. */
export async function deleteAccount(_: SettingsState, formData: FormData): Promise<SettingsState> {
  if (String(formData.get("confirm") ?? "").trim().toUpperCase() !== "APAGAR") {
    return { error: "Escreve APAGAR para confirmar." };
  }
  if (isDemo) return { error: "Não é possível apagar a conta em modo demonstração." };
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "A sessão expirou. Entra de novo e tenta outra vez." };
  const { error } = await createAdminClient().auth.admin.deleteUser(user.id);
  if (error) return { error: "Não foi possível apagar a conta. Tenta de novo daqui a pouco." };
  await supabase.auth.signOut();
  redirect("/");
}
