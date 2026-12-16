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

const CHANNEL = { email: "Email", whatsapp: "WhatsApp", manual: "Copiada" } as const;

export default async function MensagensPage() {
  const supabase = await createClient();
  const [{ data: rows }, { data: history }] = await Promise.all([
    supabase.from("message_templates").select("kind, enabled, body_pt, body_en"),
    supabase.from("messages").select("id, kind, channel, recipient, subject, status, error, created_at").order("created_at", { ascending: false }).limit(30),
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
      <PageHeader eyebrow="Escreves uma vez. Cada mensagem fica pronta no dia certo, com os dados de cada hóspede." title="Mensagens aos hóspedes" />

      <div className="rounded-xl border border-[#c9d6f5] bg-brand-soft px-5 py-4 text-sm leading-relaxed text-[#1e3a8a]">
        <p>
          No dia de cada mensagem, ela aparece no <Link href="/painel" className="font-medium underline">painel</Link> já preenchida.
          Carregas em <strong className="font-medium">Enviar no WhatsApp</strong>, o WhatsApp abre na conversa com o hóspede e só tens de confirmar.
          Vai em português para hóspedes portugueses e brasileiros e em inglês para os restantes.
        </p>
        <p className="mt-1.5">
          {isEmailConfigured()
            ? "Se o hóspede deixou email no check-in, a mensagem sai sozinha por email de manhã e já não aparece para enviar."
            : <>Quando configurares o email, as mensagens dos hóspedes que deixaram email passam a sair sozinhas. <Link href="/definicoes" className="font-medium underline">Ver como configurar</Link>.</>}
        </p>
      </div>

      <TemplateEditor templates={templates} />

      <section className="card overflow-hidden">
        <h2 className="px-5 py-4 text-[17px] font-semibold">Histórico</h2>
        {!history?.length ? (
          <Empty>Ainda não foi enviada nenhuma mensagem.</Empty>
        ) : (
          <ul className="divide-y divide-[#eef1f6] border-t border-[#eef1f6] text-sm">
            {history.map((m) => {
              const [label, tone] = STATUS[m.status as keyof typeof STATUS];
              return (
                <li key={m.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3">
                  <span className="min-w-0">
                    <span className="font-medium">{kindLabel(m.kind)}</span>
                    <span className="block text-[13px] text-muted">
                      {CHANNEL[(m.channel ?? "email") as keyof typeof CHANNEL]} para {m.recipient}, {new Date(m.created_at).toLocaleString("pt-PT", { dateStyle: "short", timeStyle: "short" })}
                    </span>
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
