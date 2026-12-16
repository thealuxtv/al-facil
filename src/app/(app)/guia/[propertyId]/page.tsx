import { headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { guideSchema } from "@/lib/guide";
import { Chip, PageHeader } from "@/components/ui";
import { CopyLink } from "@/components/CopyLink";
import { GuideView } from "@/components/GuideView";
import { GuideNotesForm } from "./GuideEditor";
import { setPublished } from "../actions";

export const dynamic = "force-dynamic";

async function siteUrl() {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL;
  const h = await headers();
  return `${h.get("x-forwarded-proto") ?? "https"}://${h.get("host")}`;
}

export default async function GuiaCasaPage({ params }: { params: Promise<{ propertyId: string }> }) {
  const { propertyId } = await params;
  const supabase = await createClient();
  const [{ data: property }, { data: guide }] = await Promise.all([
    supabase.from("properties").select("id, name").eq("id", propertyId).single(),
    supabase.from("guides").select("*").eq("property_id", propertyId).maybeSingle(),
  ]);
  if (!property) notFound();
  const parsed = guide?.content ? guideSchema.safeParse(guide.content) : null;
  const content = parsed?.success ? parsed.data : null;

  return (
    <>
      <div className="flex flex-col gap-2">
        <Link href="/guia" className="text-[13px] font-semibold text-brand hover:underline">← Todos os guias</Link>
        <PageHeader
          eyebrow={property.name}
          title="Guia do hóspede"
          actions={guide && content && (guide.published ? <Chip tone="green">Publicado</Chip> : <Chip tone="gray">Rascunho</Chip>)}
        />
      </div>

      <div className="flex flex-wrap items-start gap-6">
        <section className="card flex min-w-0 flex-[1_1_340px] flex-col gap-3 p-5">
          <div>
            <h2 className="text-[17px] font-semibold">1. Escreve à tua maneira</h2>
            <p className="mt-1 text-[13px] leading-relaxed text-muted">Notas soltas chegam. A IA organiza, corrige e traduz para inglês, francês e espanhol, sem inventar informação.</p>
          </div>
          <GuideNotesForm propertyId={propertyId} notes={guide?.notes ?? ""} hasContent={Boolean(content)} />
        </section>

        <section className="card flex min-w-0 flex-[999_1_440px] flex-col gap-4 p-5">
          <h2 className="text-[17px] font-semibold">2. Revê e publica</h2>
          {content ? (
            <>
              {guide?.generated_by === "simple" && (
                <p className="rounded-lg bg-[#fff6e5] px-3 py-2 text-[13px] text-[#6b3f00]">
                  Sem IA configurada: o guia foi organizado a partir das notas, sem tradução.
                </p>
              )}
              <GuideView content={content} compact />
              <div className="flex flex-col gap-3 border-t border-[#ecedea] pt-4">
                <form action={setPublished} className="flex flex-wrap items-center justify-between gap-3">
                  <input type="hidden" name="property_id" value={propertyId} />
                  <input type="hidden" name="published" value={guide?.published ? "false" : "true"} />
                  <p className="text-[13px] text-muted">
                    {guide?.published ? "Os hóspedes podem abrir o guia com o link abaixo." : "Publica para os hóspedes poderem abrir o guia."}
                  </p>
                  <button type="submit" className={guide?.published ? "btn-secondary" : "btn"}>
                    {guide?.published ? "Despublicar" : "Publicar guia"}
                  </button>
                </form>
                {guide?.published && <CopyLink url={`${await siteUrl()}/g/${guide.public_token}`} label="Copiar link do guia" />}
              </div>
            </>
          ) : (
            <p className="rounded-lg bg-canvas px-4 py-8 text-center text-sm text-muted">O guia aparece aqui depois de o gerares.</p>
          )}
        </section>
      </div>
    </>
  );
}
