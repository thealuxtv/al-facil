"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { MESSAGE_KINDS, type MessageKind } from "@/lib/messages";

export type SaveState = { error?: string; ok?: string };

export async function saveTemplate(_: SaveState, formData: FormData): Promise<SaveState> {
  const kind = String(formData.get("kind")) as MessageKind;
  if (!MESSAGE_KINDS.includes(kind)) return { error: "Modelo inválido." };
  const body_pt = String(formData.get("body_pt") ?? "").trim().slice(0, 3000);
  const body_en = String(formData.get("body_en") ?? "").trim().slice(0, 3000);
  if (!body_pt || !body_en) return { error: "Preenche o texto em português e em inglês." };
  const enabled = formData.get("enabled") === "on";

  const supabase = await createClient();
  const { data: existing } = await supabase.from("message_templates").select("id").eq("kind", kind).maybeSingle();
  const row = { kind, enabled, body_pt, body_en, updated_at: new Date().toISOString() };
  const { error } = existing
    ? await supabase.from("message_templates").update(row).eq("id", existing.id)
    : await supabase.from("message_templates").insert(row);
  if (error) return { error: error.message };
  revalidatePath("/mensagens");
  return { ok: "Modelo guardado." };
}

export async function resetTemplate(formData: FormData) {
  const supabase = await createClient();
  await supabase.from("message_templates").delete().eq("kind", String(formData.get("kind")));
  revalidatePath("/mensagens");
}
