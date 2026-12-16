import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/ui";
import { NewPropertyForm } from "../forms";
import type { TaxRule } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function NovaCasaPage() {
  const supabase = await createClient();
  const { data: rules } = await supabase.from("tourist_tax_rules").select("*").order("municipality");
  return (
    <>
      <PageHeader eyebrow="Configuração em poucos minutos" title="Adicionar uma casa" />
      <NewPropertyForm rules={(rules ?? []) as TaxRule[]} />
    </>
  );
}
