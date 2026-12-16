"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { syncFeed } from "@/lib/sync";
import type { IcalFeed } from "@/lib/types";

export type FormState = { error?: string; ok?: string };

const propertySchema = z.object({
  name: z.string().trim().min(2, "Indica o nome da casa."),
  rnal: z.string().trim().optional(),
  address: z.string().trim().optional(),
  tax_rule_id: z.string().optional(),
  municipality: z.string().trim().optional(),
  max_guests: z.coerce.number().int().min(1).max(50),
  checkin_time: z.string().regex(/^\d{2}:\d{2}/).optional(),
  checkout_time: z.string().regex(/^\d{2}:\d{2}/).optional(),
  cleaning_price: z.coerce.number().min(0).max(10000).optional(),
  ical_source: z.enum(["airbnb", "booking", "other"]).optional(),
  ical_url: z.string().trim().optional(),
});

export async function createProperty(_: FormState, formData: FormData): Promise<FormState> {
  const parsed = propertySchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const supabase = await createClient();
  const { tax_rule_id, municipality, ical_source, ical_url, ...rest } = parsed.data;
  if (ical_url && !/^https:\/\/\S+$/.test(ical_url)) return { error: "O link do calendário tem de começar por https://" };

  let muni = municipality ?? "";
  let ruleId: string | null = null;
  if (tax_rule_id && tax_rule_id !== "none") {
    const { data: rule } = await supabase.from("tourist_tax_rules").select("id, municipality").eq("id", tax_rule_id).single();
    if (rule) {
      ruleId = rule.id;
      muni = rule.municipality;
    }
  }
  if (!muni) return { error: "Indica o município." };

  const { data, error } = await supabase
    .from("properties")
    .insert({ ...rest, rnal: rest.rnal || null, address: rest.address || null, municipality: muni, tax_rule_id: ruleId })
    .select("id")
    .single();
  if (error) return { error: error.message };
  if (ical_url) {
    const { data: feed } = await supabase
      .from("ical_feeds")
      .insert({ property_id: data.id, source: ical_source ?? "airbnb", url: ical_url })
      .select("*")
      .single();
    if (feed) await syncFeed(supabase, feed as IcalFeed);
  }
  redirect(`/casas/${data.id}`);
}

const feedSchema = z.object({
  property_id: z.string().uuid(),
  source: z.enum(["airbnb", "booking", "other"]),
  url: z.string().trim().url("O link do calendário não é válido.").refine((u) => u.startsWith("https://"), "O link tem de começar por https://"),
});

export async function addFeed(_: FormState, formData: FormData): Promise<FormState> {
  const parsed = feedSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const supabase = await createClient();
  const { data, error } = await supabase.from("ical_feeds").insert(parsed.data).select("*").single();
  if (error) return { error: error.message };
  const res = await syncFeed(supabase, data as IcalFeed);
  revalidatePath(`/casas/${parsed.data.property_id}`);
  if (res.error) return { error: `Calendário guardado, mas a sincronização falhou: ${res.error}` };
  return { ok: `Calendário ligado: ${res.created} reservas importadas.` };
}

export async function removeFeed(formData: FormData) {
  const supabase = await createClient();
  await supabase.from("ical_feeds").delete().eq("id", String(formData.get("feed_id")));
  revalidatePath(`/casas/${formData.get("property_id")}`);
}

export async function syncProperty(formData: FormData) {
  const supabase = await createClient();
  const propertyId = String(formData.get("property_id"));
  const { data: feeds } = await supabase.from("ical_feeds").select("*").eq("property_id", propertyId);
  for (const f of (feeds ?? []) as IcalFeed[]) await syncFeed(supabase, f);
  revalidatePath(`/casas/${propertyId}`);
}

const manualSchema = z
  .object({
    property_id: z.string().uuid(),
    guest_name: z.string().trim().min(2, "Indica o nome do hóspede."),
    check_in: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Data de entrada inválida."),
    check_out: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Data de saída inválida."),
    num_guests: z.coerce.number().int().min(1).max(50),
  })
  .refine((d) => d.check_out > d.check_in, "A saída tem de ser depois da entrada.");

export async function createManualBooking(_: FormState, formData: FormData): Promise<FormState> {
  const parsed = manualSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const supabase = await createClient();
  const { data, error } = await supabase.from("bookings").insert({ ...parsed.data, source: "manual" }).select("id").single();
  if (error) return { error: error.message };
  redirect(`/reservas/${data.id}`);
}

const settingsSchema = z.object({
  property_id: z.string().uuid(),
  name: z.string().trim().min(2, "Indica o nome da casa."),
  rnal: z.string().trim().optional(),
  address: z.string().trim().optional(),
  max_guests: z.coerce.number().int().min(1).max(50),
  tax_rule_id: z.string().optional(),
  checkin_time: z.string().regex(/^\d{2}:\d{2}/, "Hora de entrada inválida."),
  checkout_time: z.string().regex(/^\d{2}:\d{2}/, "Hora de saída inválida."),
  cleaning_price: z.coerce.number().min(0).max(10000),
  default_cleaner_id: z.string().optional(),
  cleaning_checklist: z.string().max(2000).optional(),
});

export async function updateProperty(_: FormState, formData: FormData): Promise<FormState> {
  const parsed = settingsSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { property_id, tax_rule_id, default_cleaner_id, ...d } = parsed.data;
  const supabase = await createClient();

  const update: Record<string, unknown> = {
    ...d,
    rnal: d.rnal || null,
    address: d.address || null,
    cleaning_checklist: d.cleaning_checklist ?? "",
    default_cleaner_id: default_cleaner_id || null,
  };
  if (tax_rule_id && tax_rule_id !== "keep") {
    if (tax_rule_id === "none") update.tax_rule_id = null;
    else {
      const { data: rule } = await supabase.from("tourist_tax_rules").select("id, municipality").eq("id", tax_rule_id).single();
      if (rule) {
        update.tax_rule_id = rule.id;
        update.municipality = rule.municipality;
      }
    }
  }
  const { error } = await supabase.from("properties").update(update).eq("id", property_id);
  if (error) return { error: error.message };
  revalidatePath(`/casas/${property_id}`);
  return { ok: "Definições guardadas." };
}

export async function deleteProperty(formData: FormData) {
  const supabase = await createClient();
  await supabase.from("properties").delete().eq("id", String(formData.get("property_id")));
  revalidatePath("/casas");
  redirect("/casas");
}
