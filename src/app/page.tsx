import type { Metadata } from "next";
import Link from "next/link";
import { AZULEJO, Logo } from "@/components/brand";

export const metadata: Metadata = {
  title: "AL Fácil — Check-in, SIBA e taxa turística para pequenos Alojamentos Locais",
  description:
    "Software simples para quem tem 1 a 5 casas de Alojamento Local em Portugal: check-in online, boletins SIBA, taxa turística por município, limpezas e guia do hóspede.",
};

const SIGNUP = "/login?modo=criar";

const FEATURES = [
  {
    title: "Airbnb e Booking num só calendário",
    body: "Colas o link do calendário de cada plataforma e as reservas aparecem sozinhas, todos os dias.",
  },
  {
    title: "Check-in online",
    body: "O hóspede recebe um link, preenche os dados e o documento no telemóvel, em português, inglês, francês ou espanhol.",
  },
  {
    title: "Boletins SIBA prontos",
    body: "Os hóspedes estrangeiros ficam com o boletim preparado. Exportas o ficheiro e marcas como enviado.",
  },
  {
    title: "Taxa turística por município",
    body: "Calculada em cada reserva com as regras do teu município, incluindo isenções por idade e limite de noites.",
  },
  {
    title: "Limpezas sem telefonemas",
    body: "Cada saída cria uma limpeza. A tua equipa vê a agenda num link próprio e marca quando termina.",
  },
  {
    title: "Guia do hóspede com IA",
    body: "Escreves umas linhas sobre a casa e a IA organiza e traduz o guia para quatro línguas.",
  },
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
    items: ["Tudo o que tem o Básico", "Guia do hóspede com IA em 4 línguas", "Mensagens automáticas aos hóspedes", "Avisos por WhatsApp (em breve)"],
  },
  {
    name: "Pro",
    price: "6 €",
    unit: "por casa, por mês",
    who: "4 casas ou mais",
    items: ["Tudo o que tem o Plus", "Sem limite de casas", "Relatórios por casa e por ano"],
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
    <div className="w-full max-w-[380px] rounded-xl bg-white p-6 text-ink shadow-[0_24px_60px_-20px_rgba(10,20,60,0.55)]">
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
        <section className="mx-auto grid max-w-6xl items-center gap-12 px-6 pb-20 pt-10 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] md:pt-16">
          <div>
            <h1 className="max-w-[14ch] text-[42px] font-bold leading-[1.05] tracking-[-0.025em] sm:text-[56px]">
              A papelada do teu AL, tratada antes de o hóspede chegar
            </h1>
            <p className="mt-6 max-w-[46ch] text-[18px] leading-relaxed text-muted">
              Check-in online, boletins SIBA, taxa turística e limpezas num só sítio. Feito para quem tem uma, duas ou três casas e não quer passar as noites em formulários.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href={SIGNUP} className="btn h-12 px-6 text-[15px]">Criar conta grátis</Link>
              <a href="#precos" className="btn-secondary h-12 px-6 text-[15px]">Ver preços</a>
            </div>
            <p className="mt-4 text-[14px] text-muted">Os primeiros anfitriões têm 3 meses grátis. Sem cartão.</p>
          </div>
          <div style={{ backgroundImage: AZULEJO }}
            className="flex min-h-[420px] items-center justify-center rounded-2xl bg-brand px-6 py-12">
            <BookingPreview />
          </div>
        </section>

        <section className="border-t border-line bg-canvas">
          <div className="mx-auto max-w-6xl px-6 py-20">
            <h2 className="max-w-[24ch] text-[32px] font-bold leading-tight tracking-[-0.02em]">O que deixas de fazer à mão</h2>
            <div className="mt-10 grid gap-x-12 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map((f) => (
                <div key={f.title} className="border-t border-[#ccd3e0] py-6">
                  <h3 className="text-[17px] font-semibold">{f.title}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-muted">{f.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="como-funciona" className="mx-auto max-w-6xl scroll-mt-6 px-6 py-20">
          <h2 className="text-[32px] font-bold leading-tight tracking-[-0.02em]">Como funciona</h2>
          <ol className="mt-10 grid gap-10 md:grid-cols-3">
            {STEPS.map((s, i) => (
              <li key={s.title}>
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-soft text-[15px] font-semibold text-brand">{i + 1}</span>
                <h3 className="mt-4 text-[17px] font-semibold">{s.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-muted">{s.body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="precos" className="scroll-mt-6 border-t border-line bg-canvas">
          <div className="mx-auto max-w-6xl px-6 py-20">
            <h2 className="text-[32px] font-bold leading-tight tracking-[-0.02em]">Preços</h2>
            <p className="mt-3 max-w-[52ch] text-[16px] text-muted">Sem fidelização e sem custos de adesão. Pagas pelo número de casas que tens.</p>

            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {PLANS.map((p) => (
                <div key={p.name}
                  className={`flex flex-col rounded-xl bg-white p-7 ${p.featured ? "border-2 border-brand" : "border border-line"}`}>
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="text-[19px] font-semibold">{p.name}</h3>
                    <span className="text-[14px] text-muted">{p.who}</span>
                  </div>
                  <p className="mt-5">
                    <span className="text-[40px] font-bold tracking-[-0.02em]">{p.price}</span>
                    <span className="ml-1.5 text-[15px] text-muted">{p.unit}</span>
                  </p>
                  <ul className="mt-6 flex flex-1 flex-col gap-2.5 border-t border-line pt-6 text-[15px]">
                    {p.items.map((it) => (
                      <li key={it} className="flex gap-2.5">
                        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" className="mt-[3px] shrink-0">
                          <path d="M3 8.5l3 3 7-7" fill="none" stroke="#1e3a8a" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        {it}
                      </li>
                    ))}
                  </ul>
                  <Link href={SIGNUP} className={`${p.featured ? "btn" : "btn-secondary"} mt-8 h-11`}>Começar com o {p.name}</Link>
                </div>
              ))}
            </div>

            <div style={{ backgroundImage: AZULEJO }}
              className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-xl bg-brand px-7 py-6 text-white">
              <div>
                <p className="text-[18px] font-semibold">Oferta de lançamento</p>
                <p className="mt-1 text-[15px] text-[#c9d6f5]">Os primeiros anfitriões usam o AL Fácil 3 meses sem pagar, em troca de nos dizerem o que melhorar.</p>
              </div>
              <Link href={SIGNUP} className="inline-flex h-11 items-center rounded-lg bg-white px-5 text-[15px] font-medium text-brand hover:bg-brand-soft">
                Quero participar
              </Link>
            </div>
          </div>
        </section>

        <section className="mx-auto grid max-w-6xl gap-10 px-6 py-20 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
          <h2 className="text-[32px] font-bold leading-tight tracking-[-0.02em]">Perguntas frequentes</h2>
          <div className="divide-y divide-line border-y border-line">
            {FAQ.map((f) => (
              <details key={f.q} className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[17px] font-medium">
                  {f.q}
                  <span aria-hidden="true" className="text-[22px] leading-none text-muted transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 max-w-[60ch] text-[15px] leading-relaxed text-muted">{f.a}</p>
              </details>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-line">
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
