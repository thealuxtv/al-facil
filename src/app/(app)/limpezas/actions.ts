"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

export type FormState = { error?: string; ok?: string };

const cleanerSchema = z.object({
  name: z.string().trim().min(2, "Indica o nome."),
  phone: z.string().trim().max(30).optional(),
});

export async function addCleaner(_: FormState, formData: FormData): Promise<FormState> {
  const parsed = cleanerSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const supabase = await createClient();
  const { error } = await supabase.from("cleaners").insert({ name: parsed.data.name, phone: parsed.data.phone || null });
  if (error) return { error: error.message };
  revalidatePath("/limpezas/equipa");
  return { ok: `${parsed.data.name} adicionado(a) à equipa.` };
}

export async function removeCleaner(formData: FormData) {
  const supabase = await createClient();
  await supabase.from("cleaners").delete().eq("id", String(formData.get("cleaner_id")));
  revalidatePath("/limpezas/equipa");
  revalidatePath("/limpezas");
}

export async function assignCleaner(formData: FormData) {
  const cleanerId = String(formData.get("cleaner_id") ?? "");
  const supabase = await createClient();
  await supabase
    .from("cleanings")
    .update({ cleaner_id: cleanerId || null })
    .eq("id", String(formData.get("cleaning_id")));
  revalidatePath("/limpezas");
}

export async function setCleaningStatus(formData: FormData) {
  const done = formData.get("status") === "done";
  const supabase = await createClient();
  await supabase
    .from("cleanings")
    .update({ status: done ? "done" : "scheduled", done_at: done ? new Date().toISOString() : null })
    .eq("id", String(formData.get("cleaning_id")));
  revalidatePath("/limpezas");
  revalidatePath("/painel");
}
