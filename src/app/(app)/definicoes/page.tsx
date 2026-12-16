import { createClient } from "@/lib/supabase/server";
import { isEmailConfigured } from "@/lib/email";
import { Chip, PageHeader } from "@/components/ui";
import { SettingsForm } from "./SettingsForm";
import { DeleteAccount } from "./DeleteAccount";

export const dynamic = "force-dynamic";

export default async function DefinicoesPage() {
  const supabase = await createClient();
  const [{ data: { user } }, { data: settings }, { count: feeds }] = await Promise.all([
    supabase.auth.getUser(),
    supabase.from("owner_settings").select("notify_email, notify_checkin, daily_digest").maybeSingle(),
    supabase.from("ical_feeds").select("id", { count: "exact", head: true }),
  ]);
  const email = isEmailConfigured();
  const ai = Boolean(process.env.ANTHROPIC_API_KEY);

  const services: { name: string; ok: boolean; okText: string; noText: string; how?: string }[] = [
    { name: "Calendários (iCal)", ok: (feeds ?? 0) > 0, okText: `${feeds} ligado(s)`, noText: "Nenhum ligado", how: "Liga os calendários na página de cada casa." },
    {
      name: "Envio de email (Resend)",
      ok: email,
      okText: "Configurado",
      noText: "Por configurar",
      how: "Cria conta em resend.com, verifica o teu domínio e cria uma API key. No Netlify, define RESEND_API_KEY e EMAIL_FROM (ex.: AL Fácil <avisos@o-teu-dominio.pt>) e volta a publicar.",
    },
    {
      name: "IA do guia do hóspede",
      ok: ai,
      okText: "Configurada",
      noText: "Por configurar",
      how: "Cria uma chave em console.anthropic.com e define ANTHROPIC_API_KEY no Netlify.",
    },
    { name: "SIBA", ok: false, okText: "", noText: "Exportação manual (CSV)", how: "O envio automático fica para quando estiver implementado o formato oficial do SIBA." },
  ];

  return (
    <>
      <PageHeader eyebrow={user?.email ?? undefined} title="Definições" />

      <section className="card flex flex-col gap-4 p-5">
        <h2 className="text-[17px] font-semibold">Avisos para ti</h2>
        <SettingsForm
          email={settings?.notify_email ?? null}
          accountEmail={user?.email ?? null}
          notifyCheckin={settings?.notify_checkin ?? true}
          dailyDigest={settings?.daily_digest ?? true}
        />
      </section>

      <section className="card overflow-hidden">
        <h2 className="px-5 py-4 text-[17px] font-semibold">Ligações</h2>
        <ul className="divide-y divide-[#eef1f6] border-t border-[#eef1f6]">
          {services.map((s) => (
            <li key={s.name} className="flex flex-col gap-1.5 px-5 py-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-sm font-semibold">{s.name}</span>
                <Chip tone={s.ok ? "green" : "amber"}>{s.ok ? s.okText : s.noText}</Chip>
              </div>
              {!s.ok && s.how && <p className="text-[13px] leading-relaxed text-muted">{s.how}</p>}
            </li>
          ))}
        </ul>
      </section>

      <section className="card flex flex-col gap-3 p-5">
        <h2 className="text-[17px] font-semibold">Apagar conta</h2>
        <DeleteAccount />
      </section>
    </>
  );
}
