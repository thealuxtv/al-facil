"use server";

import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";

/** A equipa marca uma limpeza como feita. Só pode mexer nas limpezas atribuídas a si. */
export async function markCleaning(token: string, cleaningId: string, done: boolean) {
  if (!/^[a-f0-9]{36}$/.test(token)) return;
  const supabase = createAdminClient();
  const { data: cleaner } = await supabase.from("cleaners").select("id").eq("access_token", token).single();
  if (!cleaner) return;
  await supabase
    .from("cleanings")
    .update({ status: done ? "done" : "scheduled", done_at: done ? new Date().toISOString() : null })
    .eq("id", cleaningId)
    .eq("cleaner_id", cleaner.id);
  revalidatePath(`/e/${token}`);
}
