import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BookOpenText, CalendarSync, Check, FileCheck2, IdCard, ReceiptEuro, SprayCan, X, type LucideIcon } from "lucide-react";
import { AZULEJO, Logo } from "@/components/brand";
import painel from "../../public/landing/painel.webp";

export const metadata: Metadata = {
  title: "AL Fácil — Check-in, SIBA e taxa turística para pequenos Alojamentos Locais",
  description:
    "Software simples para quem tem 1 a 5 casas de Alojamento Local em Portugal: check-in online, boletins SIBA, taxa turística por município, limpezas e guia do hóspede.",
};

const SIGNUP = "/login?modo=criar";

const FEATURES: { icon: LucideIcon; title: string; body: string }[] = [
  {
    icon: CalendarSync,
    title: "Airbnb e Booking num só calendário",
    body: "Colas o link do calendário de cada plataforma e as reservas aparecem sozinhas, todos os dias.",
  },
  {
    icon: IdCard,
    title: "Check-in online",
    body: "O hóspede recebe um link, preenche os dados e o documento no telemóvel, em português, inglês, francês ou espanhol.",
  },
  {
    icon: FileCheck2,
    title: "Boletins SIBA prontos",
    body: "Os hóspedes estrangeiros ficam com o boletim preparado. Exportas o ficheiro e marcas como enviado.",
  },
  {
    icon: ReceiptEuro,
    title: "Taxa turística por município",
    body: "Calculada em cada reserva com as regras do teu município, incluindo isenções por idade e limite de noites.",
  },
  {
    icon: SprayCan,
    title: "Limpezas sem telefonemas",
    body: "Cada saída cria uma limpeza. A tua equipa vê a agenda num link próprio e marca quando termina.",
  },
  {
    icon: BookOpenText,
    title: "Guia do hóspede com IA",
    body: "Escreves umas linhas sobre a casa e a IA organiza e traduz o guia para quatro línguas.",
  },
];

const BY_HAND = [
  "Pedir fotografias dos passaportes por WhatsApp",
  "Copiar cada documento, campo a campo, para o SIBA",
  "Contar noites e idades para calcular a taxa turística",
  "Somar tudo numa folha de Excel no fim do mês",
  "Ligar à pessoa da limpeza a lembrar a saída de domingo",
];

const WITH_APP = [
  "O hóspede preenche os dados no telemóvel, antes de chegar",
  "O boletim SIBA fica pronto a exportar",
  "A taxa é calculada em cada reserva, com as regras do município",
  "O total do mês aparece no painel, por município",
  "A limpeza é criada sozinha e aparece na agenda da equipa",
];

const STEPS = [
  { title: "Adicionas a casa", body: "Nome, município, n.º de registo e o link do calendário do Airbnb ou do Booking. Leva uns minutos." },
  { title: "O hóspede faz o check-in", body: "Envias o link na mensagem de boas-vindas. Os dados chegam antes de ele chegar." },
  { title: "Tratas da papelada num clique", body: "SIBA, taxa do mês e limpezas já estão à tua espera no painel." },
];

const PLANS = [
  {
    name: "Básico",
    price: "9 €",
    unit: "por mês",
    who: "1 casa",
    items: ["Calendários Airbnb e Booking", "Check-in online", "Boletins SIBA", "Taxa turística", "Limpezas e relatórios"],
  },
  {
    name: "Plus",
    price: "19 €",
    unit: "por mês",
    who: "Até 3 casas",
    featured: true,
    items: ["Tudo o que tem o Básico", "Guia do hóspede com IA em 4 línguas", "Mensagens aos hóspedes pelo WhatsApp, num clique", "Avisos para ti por WhatsApp (em breve)"],
  },
  {
    name: "Pro",
    price: "6 €",
    unit: "por casa, por mês",
    who: "4 casas ou mais",
    soft: true,
    note: "Com 4 casas, ficas a pagar 24 € por mês.",
    items: ["Tudo o que tem o Plus", "Sem limite de casas", "Relatórios por casa e por ano", "Ajuda na configuração das casas", "Resposta prioritária por email"],
  },
];

const FAQ = [
  {
    q: "Tenho de deixar o Airbnb ou o Booking?",
    a: "Não. Continuas a receber reservas onde já recebes. O AL Fácil lê os calendários dessas plataformas e trata do que vem a seguir.",
  },
  {
    q: "O boletim é enviado ao SIBA automaticamente?",
    a: "Por agora, o AL Fácil prepara os boletins e gera o ficheiro para submeteres no portal. O envio automático está a ser preparado.",
  },
  {
    q: "E se o meu município não cobrar taxa turística?",
    a: "Sem problema. A casa fica sem taxa e o resto funciona igual.",
  },
  {
    q: "Posso cancelar quando quiser?",
    a: "Sim. Não há fidelização nem custos de adesão.",
  },
];

function BookingPreview() {
  const rows = [
    { label: "Dados dos hóspedes", value: "Recebidos", color: "#1f8a55" },
    { label: "Boletim SIBA", value: "Pronto a enviar", color: "#c27803" },
    { label: "Taxa turística", value: "12,00 €", color: "#1e3a8a" },
    { label: "Limpeza", value: "Domingo, Rosa", color: "#1e3a8a" },
  ];
  return (
    <div className="rise rise-2 relative w-full max-w-[380px] rounded-xl bg-white p-6 text-ink shadow-[0_30px_70px_-25px_rgba(6,14,48,0.6)]">
      <p className="text-[13px] text-muted">Casa do Rio, Vila Nova de Gaia</p>
      <p className="mt-1 text-[20px] font-bold leading-snug">Claire Martin chega sexta-feira</p>
      <p className="text-[14px] text-muted">3 hóspedes, 2 noites</p>
      <ul className="mt-5 divide-y divide-line border-t border-line">
        {rows.map((r) => (
          <li key={r.label} className="flex items-center justify-between gap-4 py-3 text-[14px]">
            <span className="text-muted">{r.label}</span>
            <span className="chip" style={{ color: r.color, ["--dot" as string]: r.color }}>{r.value}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Aviso flutuante por cima do cartão, como chegaria ao anfitrião. */
function Notice() {
  return (
    <div className="rise rise-3 absolute -left-4 -top-[4.75rem] z-10 hidden w-[270px] items-start gap-3 rounded-xl bg-white p-3.5 shadow-[0_18px_40px_-18px_rgba(6,14,48,0.55)] sm:flex lg:-left-12">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#e7f5ee] text-[#1f8a55]">
        <Check size={18} strokeWidth={2.2} aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="text-[13.5px] font-semibold leading-snug text-ink">Check-in concluído</p>
        <p className="text-[13px] leading-snug text-muted">Claire Martin enviou os dados de 3 hóspedes</p>
      </div>
    </div>
  );
}

function H2({ children, light }: { children: React.ReactNode; light?: boolean }) {
  return (
    <h2 className={`max-w-[22ch] text-[34px] font-bold leading-[1.1] tracking-[-0.022em] sm:text-[40px] ${light ? "text-white" : ""}`}>
      {children}
    </h2>
  );
}

export default function LandingPage() {
  return (
    <div className="bg-white">
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-5">
        <Link href="/" aria-label="AL Fácil, início"><Logo light={false} /></Link>
        <nav className="flex items-center gap-1 text-[15px] sm:gap-2">
          <a href="#como-funciona" className="hidden rounded-md px-3 py-2 hover:bg-canvas sm:block">Como funciona</a>
          <a href="#precos" className="hidden rounded-md px-3 py-2 hover:bg-canvas sm:block">Preços</a>
          <Link href="/login" className="rounded-md px-3 py-2 hover:bg-canvas">Entrar</Link>
          <Link href={SIGNUP} className="btn ml-1">Experimentar</Link>
        </nav>
      </header>

      <main>
        <section className="mx-auto grid max-w-6xl items-center gap-14 px-6 pb-24 pt-10 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] md:pt-16">
          <div className="rise">
            <p className="inline-flex items-center gap-2 rounded-full border border-line bg-canvas px-3 py-1 text-[13.5px] text-muted">
              <span className="h-1.5 w-1.5 rounded-full bg-[#1f8a55]" aria-hidden="true" />
              3 meses grátis para os primeiros anfitriões
            </p>
            <h1 className="mt-6 max-w-[14ch] text-[44px] font-bold leading-[1.02] tracking-[-0.03em] sm:text-[62px]">
              A papelada do teu AL, tratada antes de o hóspede chegar
            </h1>
            <p className="mt-6 max-w-[46ch] text-[18px] leading-relaxed text-muted">
              Check-in online, boletins SIBA, taxa turística e limpezas num só sítio. Feito para quem tem uma, duas ou três casas e não quer passar as noites em formulários.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href={SIGNUP} className="btn h-12 px-6 text-[15px]">Criar conta grátis</Link>
              <a href="#como-funciona" className="btn-secondary h-12 px-6 text-[15px]">Ver como funciona</a>
            </div>
            <p className="mt-4 text-[14px] text-muted">Sem cartão. Configuras a primeira casa em poucos minutos.</p>
          </div>
          <div style={{ backgroundImage: AZULEJO }}
            className="relative flex min-h-[460px] items-center overflow-hidden justify-center rounded-[20px] bg-brand px-6 py-14">
            <div className="relative sm:mt-12">
              <Notice />
              <BookingPreview />
            </div>
          </div>
        </section>

        <section className="border-t border-line bg-canvas">
          <div className="mx-auto max-w-6xl px-6 py-24">
            <H2>Cada reserva, sem as tarefas repetidas</H2>
            <p className="mt-4 max-w-[54ch] text-[17px] leading-relaxed text-muted">
              Quem gere um alojamento local conhece a rotina. O AL Fácil não a torna mais rápida: tira-a das tuas mãos.
            </p>
            <div className="mt-12 grid gap-5 md:grid-cols-2">
              <div className="rounded-2xl border border-line bg-white p-8">
                <p className="text-[15px] font-medium text-muted">Hoje, à mão</p>
                <ul className="mt-5 flex flex-col gap-3.5">
                  {BY_HAND.map((t) => (
                    <li key={t} className="flex gap-3 text-[16px] leading-snug text-[#4a5468]">
                      <X size={18} className="mt-0.5 shrink-0 text-[#a3acbd]" aria-hidden="true" />
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
              <div style={{ backgroundImage: AZULEJO }} className="rounded-2xl bg-brand p-8 text-white">
                <p className="text-[15px] font-medium text-[#c9d6f5]">Com o AL Fácil</p>
                <ul className="mt-5 flex flex-col gap-3.5">
                  {WITH_APP.map((t) => (
                    <li key={t} className="flex gap-3 text-[16px] leading-snug">
                      <Check size={18} strokeWidth={2.2} className="mt-0.5 shrink-0 text-[#9fd8b9]" aria-hidden="true" />
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-6 pt-24">
          <div className="grid items-end gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            <H2>Tudo o que importa hoje, num só ecrã</H2>
            <p className="max-w-[46ch] text-[17px] leading-relaxed text-muted">
              Quem chega, quem já fez check-in, que boletins faltam e quanto há de taxa turística no mês. Abres o painel de manhã e sabes o que tens de fazer.
            </p>
          </div>
          <figure className="mt-12 overflow-hidden rounded-2xl border border-line bg-canvas shadow-[0_40px_80px_-40px_rgba(6,14,48,0.45)]">
            <div className="flex items-center gap-3 border-b border-line bg-white px-4 py-2.5">
              <span className="flex gap-1.5" aria-hidden="true">
                <span className="h-2.5 w-2.5 rounded-full bg-[#e1e6ef]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#e1e6ef]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#e1e6ef]" />
              </span>
              <span className="mx-auto rounded-md bg-canvas px-4 py-1 text-[12.5px] text-muted">al-facil.netlify.app/painel</span>
            </div>
            <Image src={painel} alt="Painel do AL Fácil com as próximas chegadas, o estado do check-in e do SIBA e a taxa turística do mês" sizes="(min-width: 1152px) 1104px, 100vw" placeholder="blur" />
          </figure>
        </section>

        <section className="mx-auto max-w-6xl px-6 py-24">
          <H2>O que deixas de fazer à mão</H2>
          <div className="mt-12 grid gap-x-12 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => (
              <div key={f.title} className="border-t border-line py-7">
                <f.icon size={24} strokeWidth={1.7} className="text-brand" aria-hidden="true" />
                <h3 className="mt-4 text-[18px] font-semibold">{f.title}</h3>
                <p className="mt-2 text-[15.5px] leading-relaxed text-muted">{f.body}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="como-funciona" className="scroll-mt-6 border-t border-line bg-canvas">
          <div className="mx-auto max-w-6xl px-6 py-24">
            <H2>Começas hoje, em três passos</H2>
            <ol className="relative mt-12 grid gap-10 md:grid-cols-3">
              <span aria-hidden="true" className="absolute left-[18px] right-[18px] top-[18px] hidden h-px bg-[#ccd3e0] md:block" />
              {STEPS.map((s, i) => (
                <li key={s.title} className="relative">
                  <span className="relative flex h-9 w-9 items-center justify-center rounded-full bg-brand text-[15px] font-semibold text-white ring-8 ring-canvas">{i + 1}</span>
                  <h3 className="mt-5 text-[18px] font-semibold">{s.title}</h3>
                  <p className="mt-2 max-w-[34ch] text-[15.5px] leading-relaxed text-muted">{s.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="precos" className="scroll-mt-6">
          <div className="mx-auto max-w-6xl px-6 py-24">
            <H2>Um preço simples, pelo número de casas</H2>
            <p className="mt-4 max-w-[52ch] text-[17px] text-muted">Sem fidelização e sem custos de adesão.</p>

            <div className="mt-12 grid gap-5 md:grid-cols-3">
              {PLANS.map((p) => (
                <div key={p.name}
                  className={`relative flex flex-col rounded-2xl p-7 ${p.featured ? "bg-brand text-white" : p.soft ? "border border-[#c9d6f5] bg-brand-soft" : "border border-line bg-white"}`}
                  style={p.featured ? { backgroundImage: AZULEJO } : undefined}>
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="text-[19px] font-semibold">{p.name}</h3>
                    <span className={`text-[14px] ${p.featured ? "text-[#c9d6f5]" : "text-muted"}`}>{p.who}</span>
                  </div>
                  <p className="mt-5">
                    <span className="text-[44px] font-bold tracking-[-0.03em]">{p.price}</span>
                    <span className={`ml-1.5 text-[15px] ${p.featured ? "text-[#c9d6f5]" : "text-muted"}`}>{p.unit}</span>
                  </p>
                  {"note" in p && <p className="mt-1 text-[14px] text-muted">{p.note}</p>}
                  <ul className={`mt-6 flex flex-1 flex-col gap-2.5 border-t pt-6 text-[15px] ${p.featured ? "border-white/20" : p.soft ? "border-[#c9d6f5]" : "border-line"}`}>
                    {p.items.map((it) => (
                      <li key={it} className="flex gap-2.5">
                        <Check size={17} strokeWidth={2.2} className={`mt-[3px] shrink-0 ${p.featured ? "text-[#9fd8b9]" : "text-brand"}`} aria-hidden="true" />
                        {it}
                      </li>
                    ))}
                  </ul>
                  <Link href={SIGNUP}
                    className={p.featured
                      ? "mt-8 inline-flex h-11 items-center justify-center rounded-lg bg-white text-[15px] font-medium text-brand hover:bg-brand-soft"
                      : "btn-secondary mt-8 h-11"}>
                    Começar com o {p.name}
                  </Link>
                </div>
              ))}
            </div>
            <p className="mt-6 text-[15px] text-muted">
              Oferta de lançamento: os primeiros anfitriões usam o AL Fácil 3 meses sem pagar, em troca de nos dizerem o que melhorar.
            </p>
          </div>
        </section>

        <section className="mx-auto grid max-w-6xl gap-10 border-t border-line px-6 py-24 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
          <H2>Perguntas frequentes</H2>
          <div className="divide-y divide-line border-y border-line">
            {FAQ.map((f) => (
              <details key={f.q} className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[17px] font-medium">
                  {f.q}
                  <span aria-hidden="true" className="text-[22px] leading-none text-muted transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 max-w-[60ch] text-[15.5px] leading-relaxed text-muted">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="px-4 pb-4 sm:px-6 sm:pb-6">
          <div style={{ backgroundImage: AZULEJO }}
            className="mx-auto flex max-w-6xl flex-col items-start gap-8 rounded-[24px] bg-brand px-8 py-16 sm:px-14 md:flex-row md:items-end md:justify-between">
            <div>
              <H2 light>Este fim de semana, deixa a papelada para o AL Fácil</H2>
              <p className="mt-4 max-w-[46ch] text-[17px] leading-relaxed text-[#c9d6f5]">
                Cria conta, adiciona a primeira casa e envia o link de check-in ao próximo hóspede.
              </p>
            </div>
            <Link href={SIGNUP} className="inline-flex h-12 shrink-0 items-center rounded-lg bg-white px-6 text-[15px] font-medium text-brand hover:bg-brand-soft">
              Criar conta grátis
            </Link>
          </div>
        </section>
      </main>

      <footer>
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-8 text-[14px] text-muted">
          <Logo light={false} />
          <nav className="flex flex-wrap gap-x-5 gap-y-2">
            <Link href="/termos" className="hover:text-ink">Termos de serviço</Link>
            <Link href="/privacidade" className="hover:text-ink">Política de privacidade</Link>
          </nav>
          <p className="w-full sm:w-auto">Feito em Vila Nova de Gaia para anfitriões de todo o país.</p>
        </div>
      </footer>
    </div>
  );
}
