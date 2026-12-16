import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { guideSchema, pickLang } from "@/lib/guide";
import { GuideView } from "@/components/GuideView";

export const dynamic = "force-dynamic";
export const metadata = { title: "Guest guide", robots: { index: false } };

export default async function PublicGuidePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (!/^[a-f0-9]{24}$/.test(token)) notFound();
  const supabase = createAdminClient();
  const { data } = await supabase
    .from("guides")
    .select("content, published, property:properties(name, municipality)")
    .eq("public_token", token)
    .single();
  if (!data?.published) notFound();
  const parsed = guideSchema.safeParse(data.content);
  if (!parsed.success) notFound();
  const property = (Array.isArray(data.property) ? data.property[0] : data.property) as { name: string; municipality: string };
  const lang = pickLang((await headers()).get("accept-language"));

  return (
    <main className="mx-auto min-h-screen max-w-lg bg-canvas pb-10">
      <header className="bg-brand px-5 pb-5 pt-6 text-white">
        <p className="text-[13px] font-semibold text-[#c9d6f5]">{property.name} · {property.municipality}</p>
      </header>
      <div className="p-4">
        <GuideView content={parsed.data} initialLang={lang} />
      </div>
    </main>
  );
}
