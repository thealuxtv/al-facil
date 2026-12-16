"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { generateWithAI, simpleGuide } from "@/lib/guide";

export type GuideState = { error?: string; ok?: string };

export async function generateGuide(_: GuideState, formData: FormData): Promise<GuideState> {
  const propertyId = String(formData.get("property_id"));
  const notes = String(formData.get("notes") ?? "").trim().slice(0, 4000);
  if (notes.length < 10) return { error: "Escreve pelo menos algumas linhas sobre a casa." };

  const supabase = await createClient();
  const { data: property } = await supabase.from("properties").select("id, name").eq("id", propertyId).single();
  if (!property) return { error: "Casa não encontrada." };

  let content;
  let generatedBy: "ai" | "simple" = "ai";
  try {
    content = await generateWithAI(property.name, notes);
  } catch (e) {
    return { error: `Não foi possível gerar com IA (${e instanceof Error ? e.message : "erro"}). Tenta outra vez.` };
  }
  if (!content) {
    content = simpleGuide(property.name, notes);
    generatedBy = "simple";
  }

  const row = { property_id: propertyId, notes, content, generated_by: generatedBy, updated_at: new Date().toISOString() };
  const { data: existing } = await supabase.from("guides").select("id").eq("property_id", propertyId).maybeSingle();
  const { error } = existing
    ? await supabase.from("guides").update(row).eq("id", existing.id)
    : await supabase.from("guides").insert(row);
  if (error) return { error: error.message };

  revalidatePath(`/guia/${propertyId}`);
  return {
    ok: generatedBy === "ai"
      ? "Guia gerado em português, inglês, francês e espanhol. Revê-o antes de publicar."
      : "Guia organizado a partir das notas, sem tradução: a IA não está configurada (falta ANTHROPIC_API_KEY).",
  };
}

export async function setPublished(formData: FormData) {
  const propertyId = String(formData.get("property_id"));
  const supabase = await createClient();
  await supabase.from("guides").update({ published: formData.get("published") === "true" }).eq("property_id", propertyId);
  revalidatePath(`/guia/${propertyId}`);
  revalidatePath("/guia");
}
