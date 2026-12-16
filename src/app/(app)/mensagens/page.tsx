import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { DEFAULT_TEMPLATES, MESSAGE_KINDS, KIND_INFO, type MessageKind } from "@/lib/messages";
import { isEmailConfigured } from "@/lib/email";
import { Chip, Empty, PageHeader } from "@/components/ui";
import { TemplateEditor, type TemplateData } from "./TemplateEditor";

export const dynamic = "force-dynamic";

const STATUS = { sent: ["Enviada", "green"], skipped: ["Não enviada", "gray"], error: ["Erro", "red"] } as const;

function kindLabel(kind: string) {
  if (kind in KIND_INFO) return KIND_INFO[kind as MessageKind].title;
  if (kind.startsWith("resumo-")) return "Resumo diário (para ti)";
  if (kind === "aviso-checkin") return "Aviso de check-in (para ti)";
  return kind;
}

export default async function MensagensPage() {
  const supabase = await createClient();
  const [{ data: rows }, { data: history }] = await Promise.all([
    supabase.from("message_templates").select("kind, enabled, body_pt, body_en"),
    supabase.from("messages").select("id, kind, recipient, subject, status, error, created_at").order("created_at", { ascending: false }).limit(30),
  ]);
  const custom = new Map((rows ?? []).map((r) => [r.kind as MessageKind, r]));
  const templates: TemplateData[] = MESSAGE_KINDS.map((k) => {
    const c = custom.get(k);
    return c
      ? { kind: k, enabled: c.enabled, body_pt: c.body_pt, body_en: c.body_en, custom: true }
      : { kind: k, enabled: true, body_pt: DEFAULT_TEMPLATES[k].pt, body_en: DEFAULT_TEMPLATES[k].en, custom: false };
  });

  return (
    <>
      <PageHeader eyebrow="Em português para hóspedes portugueses e brasileiros, em inglês para os restantes" title="Mensagens automáticas" />

      {!isEmailConfigured() && (
        <p className="rounded-xl border border-[#f3d9a6] bg-[#fff6e5] px-5 py-3 text-sm text-[#6b3f00]">
          O envio de email ainda não está configurado, por isso as mensagens automáticas ficam registadas mas não são enviadas.{" "}
          <Link href="/definicoes" className="font-semibold underline">Ver como configurar</Link>.
        </p>
      )}

      <TemplateEditor templates={templates} />

      <section className="card overflow-hidden">
        <h2 className="px-5 py-4 text-[17px] font-semibold">Histórico</h2>
        {!history?.length ? (
          <Empty>Ainda não foi enviada nenhuma mensagem.</Empty>
        ) : (
          <ul className="divide-y divide-[#ecedea] border-t border-[#ecedea] text-sm">
            {history.map((m) => {
              const [label, tone] = STATUS[m.status as keyof typeof STATUS];
              return (
                <li key={m.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3">
                  <span className="min-w-0">
                    <span className="font-medium">{kindLabel(m.kind)}</span>
                    <span className="text-muted"> · {m.recipient} · {new Date(m.created_at).toLocaleString("pt-PT")}</span>
                    {m.error && m.status === "error" && <span className="block text-xs text-red-700">{m.error}</span>}
                  </span>
                  <Chip tone={tone}>{label}</Chip>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </>
  );
}
