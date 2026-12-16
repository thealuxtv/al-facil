"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

export type FormState = { error?: string; ok?: string };

const schema = z.object({
  property_id: z.string().uuid("Escolhe a casa."),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Data inválida."),
  category: z.enum(["manutencao", "consumiveis", "servicos", "impostos", "outros"]),
  description: z.string().trim().max(200).optional(),
  amount: z.string().transform((v) => Number(v.replace(",", "."))).pipe(z.number().positive("Valor inválido.").max(1_000_000)),
});

export async function addExpense(_: FormState, formData: FormData): Promise<FormState> {
  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const supabase = await createClient();
  const { error } = await supabase.from("expenses").insert({ ...parsed.data, description: parsed.data.description || null });
  if (error) return { error: error.message };
  revalidatePath("/relatorios");
  return { ok: "Despesa registada." };
}

export async function deleteExpense(formData: FormData) {
  const supabase = await createClient();
  await supabase.from("expenses").delete().eq("id", String(formData.get("expense_id")));
  revalidatePath("/relatorios");
}
