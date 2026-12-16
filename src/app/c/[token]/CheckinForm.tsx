"use client";

import { useEffect, useState, useTransition } from "react";
import { countryOptions } from "@/lib/countries";
import { submitCheckin } from "./actions";

type Lang = "en" | "pt";

const T = {
  en: {
    title: "Online check-in",
    law: "Portuguese law requires the details of every guest.",
    guest: "Guest",
    of: "of",
    name: "Full name",
    nationality: "Nationality",
    birth: "Date of birth",
    docType: "Document type",
    passport: "Passport",
    idCard: "ID card",
    other: "Other",
    docNumber: "Document number",
    docCountry: "Issuing country",
    residence: "Country of residence",
    email: "Email (optional)",
    emailHint: "We'll send you arrival details and the house guide.",
    phone: "Mobile number for WhatsApp (optional)",
    phoneHint: "Your host can send you arrival details here. Include the country code.",
    choose: "Choose…",
    add: "+ Add another guest",
    remove: "Remove",
    consent:
      "I understand that these details are shared with the Portuguese authorities, as required by law, and kept for one year.",
    privacy: "Privacy policy",
    submit: "Send details",
    sending: "Sending…",
    done: "Thank you! Your check-in is complete.",
    doneSub: "Your host has received your details. Have a great stay.",
    errInvalid: "Please check that every field is filled in correctly.",
    errClosed: "This check-in is no longer open. Please contact your host.",
    errServer: "Something went wrong. Please try again in a moment.",
  },
  pt: {
    title: "Check-in online",
    law: "A lei portuguesa exige os dados de todos os hóspedes.",
    guest: "Hóspede",
    of: "de",
    name: "Nome completo",
    nationality: "Nacionalidade",
    birth: "Data de nascimento",
    docType: "Tipo de documento",
    passport: "Passaporte",
    idCard: "Cartão de cidadão / identidade",
    other: "Outro",
    docNumber: "Número do documento",
    docCountry: "País emissor",
    residence: "País de residência",
    email: "Email (opcional)",
    emailHint: "Enviamos as informações de chegada e o guia da casa.",
    phone: "Telemóvel para WhatsApp (opcional)",
    phoneHint: "O anfitrião pode enviar-lhe aqui as informações de chegada.",
    choose: "Escolher…",
    add: "+ Adicionar hóspede",
    remove: "Remover",
    consent:
      "Tomei conhecimento de que estes dados são comunicados às autoridades portuguesas, como exige a lei, e guardados durante um ano.",
    privacy: "Política de privacidade",
    submit: "Enviar dados",
    sending: "A enviar…",
    done: "Obrigado! O check-in está concluído.",
    doneSub: "O anfitrião recebeu os seus dados. Boa estadia!",
    errInvalid: "Verifique se todos os campos estão bem preenchidos.",
    errClosed: "Este check-in já não está aberto. Contacte o anfitrião.",
    errServer: "Ocorreu um erro. Tente novamente daqui a pouco.",
  },
} as const;

type GuestForm = {
  full_name: string;
  nationality: string;
  birth_date: string;
  document_type: "passport" | "id_card" | "other";
  document_number: string;
  document_country: string;
  residence_country: string;
  email: string;
  phone: string;
};

const emptyGuest = (): GuestForm => ({
  full_name: "",
  nationality: "",
  birth_date: "",
  document_type: "passport",
  document_number: "",
  document_country: "",
  residence_country: "",
  email: "",
  phone: "",
});

// Formatação própria (igual no servidor e no browser) para evitar erros de hidratação
const MONTHS = {
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  pt: ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"],
};
const fmtDate = (d: string, lang: Lang) => {
  const [, m, day] = d.split("-").map(Number);
  return `${day} ${MONTHS[lang][m - 1]}`;
};

export function CheckinForm(props: {
  token: string;
  propertyName: string;
  municipality: string;
  checkIn: string;
  checkOut: string;
  initialGuests: number;
  maxGuests: number;
  alreadyDone: boolean;
}) {
  const [lang, setLang] = useState<Lang>("en");
  const t = T[lang];
  // A lista de países é gerada só no browser: os nomes do Intl variam entre o Node e cada browser
  const [countries, setCountries] = useState<{ code: string; name: string }[]>([]);
  useEffect(() => setCountries(countryOptions(lang === "pt" ? "pt-PT" : "en-GB")), [lang]);
  const [guests, setGuests] = useState<GuestForm[]>(() =>
    Array.from({ length: Math.max(1, props.initialGuests) }, emptyGuest),
  );
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(props.alreadyDone);
  const [pending, startTransition] = useTransition();

  const update = (i: number, field: keyof GuestForm, value: string) =>
    setGuests((gs) =>
      gs.map((g, j) => {
        if (j !== i) return g;
        const next = { ...g, [field]: value } as GuestForm;
        // Preenche por defeito os países a partir da nacionalidade
        if (field === "nationality") {
          if (!g.document_country) next.document_country = value;
          if (!g.residence_country) next.residence_country = value;
        }
        return next;
      }),
    );

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const res = await submitCheckin(props.token, { guests, consent });
      if (res.ok) setDone(true);
      else setError(res.error === "closed" ? t.errClosed : res.error === "server" ? t.errServer : t.errInvalid);
    });
  }

  const header = (
    <header className="flex flex-col gap-2 bg-brand px-5 pb-5 pt-6 text-white">
      <div className="flex items-center justify-between gap-3">
        <span className="text-[13px] font-semibold text-[#c9d6f5]">
          {props.propertyName} · {props.municipality}
        </span>
        <div role="group" aria-label="Language" className="flex gap-1">
          {(["en", "pt"] as const).map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => setLang(l)}
              aria-pressed={lang === l}
              className={`rounded-md px-2 py-1 text-xs font-medium ${lang === l ? "bg-white text-brand" : "text-[#c9d6f5]"}`}
            >
              {l.toUpperCase()}
            </button>
          ))}
        </div>
      </div>
      <h1 className="text-2xl font-bold">{t.title}</h1>
      <p className="text-[13px] text-[#e6ecf8]">
        {fmtDate(props.checkIn, lang)} – {fmtDate(props.checkOut, lang)} · {t.law}
      </p>
    </header>
  );

  if (done) {
    return (
      <main className="mx-auto min-h-screen max-w-lg bg-canvas">
        {header}
        <div className="m-5 card p-6 text-center">
          <p className="text-lg font-bold text-brand">{t.done}</p>
          <p className="mt-2 text-sm text-muted">{t.doneSub}</p>
        </div>
      </main>
    );
  }

  const field = "flex flex-col gap-1";
  return (
    <main className="mx-auto min-h-screen max-w-lg bg-canvas pb-10">
      {header}
      <form onSubmit={onSubmit} className="flex flex-col gap-4 p-5">
        {guests.map((g, i) => (
          <fieldset key={i} className="card flex flex-col gap-3 p-4">
            <legend className="sr-only">
              {t.guest} {i + 1}
            </legend>
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold">
                {t.guest} {i + 1} {t.of} {guests.length}
              </span>
              {guests.length > 1 && (
                <button
                  type="button"
                  className="text-[13px] font-semibold text-red-700"
                  onClick={() => setGuests((gs) => gs.filter((_, j) => j !== i))}
                >
                  {t.remove}
                </button>
              )}
            </div>
            <div className={field}>
              <label className="label" htmlFor={`name-${i}`}>{t.name}</label>
              <input id={`name-${i}`} required className="input" value={g.full_name}
                onChange={(e) => update(i, "full_name", e.target.value)} autoComplete={i === 0 ? "name" : "off"} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className={field}>
                <label className="label" htmlFor={`nat-${i}`}>{t.nationality}</label>
                <select id={`nat-${i}`} required className="input" value={g.nationality}
                  onChange={(e) => update(i, "nationality", e.target.value)}>
                  <option value="">{t.choose}</option>
                  {countries.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
                </select>
              </div>
              <div className={field}>
                <label className="label" htmlFor={`birth-${i}`}>{t.birth}</label>
                <input id={`birth-${i}`} type="date" required className="input" value={g.birth_date}
                  onChange={(e) => update(i, "birth_date", e.target.value)} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className={field}>
                <label className="label" htmlFor={`dt-${i}`}>{t.docType}</label>
                <select id={`dt-${i}`} className="input" value={g.document_type}
                  onChange={(e) => update(i, "document_type", e.target.value)}>
                  <option value="passport">{t.passport}</option>
                  <option value="id_card">{t.idCard}</option>
                  <option value="other">{t.other}</option>
                </select>
              </div>
              <div className={field}>
                <label className="label" htmlFor={`dn-${i}`}>{t.docNumber}</label>
                <input id={`dn-${i}`} required className="input" value={g.document_number}
                  onChange={(e) => update(i, "document_number", e.target.value)} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className={field}>
                <label className="label" htmlFor={`dc-${i}`}>{t.docCountry}</label>
                <select id={`dc-${i}`} required className="input" value={g.document_country}
                  onChange={(e) => update(i, "document_country", e.target.value)}>
                  <option value="">{t.choose}</option>
                  {countries.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
                </select>
              </div>
              <div className={field}>
                <label className="label" htmlFor={`rc-${i}`}>{t.residence}</label>
                <select id={`rc-${i}`} required className="input" value={g.residence_country}
                  onChange={(e) => update(i, "residence_country", e.target.value)}>
                  <option value="">{t.choose}</option>
                  {countries.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
                </select>
              </div>
            </div>
            {i === 0 && (
              <div className={field}>
                <label className="label" htmlFor="email-0">{t.email}</label>
                <input id="email-0" type="email" className="input" value={g.email} autoComplete="email"
                  onChange={(e) => update(0, "email", e.target.value)} />
                <span className="text-xs text-muted">{t.emailHint}</span>
              </div>
            )}
            {i === 0 && (
              <div className={field}>
                <label className="label" htmlFor="phone-0">{t.phone}</label>
                <input id="phone-0" type="tel" inputMode="tel" className="input" value={g.phone} autoComplete="tel"
                  placeholder="+44 7700 900123" onChange={(e) => update(0, "phone", e.target.value)} />
                <span className="text-xs text-muted">{t.phoneHint}</span>
              </div>
            )}
          </fieldset>
        ))}

        {guests.length < props.maxGuests && (
          <button type="button" className="btn-secondary" onClick={() => setGuests((gs) => [...gs, emptyGuest()])}>
            {t.add}
          </button>
        )}

        <label className="flex items-start gap-3 text-[13px] leading-relaxed text-[#4a5468]">
          <input type="checkbox" required checked={consent} onChange={(e) => setConsent(e.target.checked)}
            className="mt-0.5 h-5 w-5 accent-brand" />
          <span>
            {t.consent}{" "}
            <a href="/privacidade#hospedes" target="_blank" className="text-brand underline">{t.privacy}</a>
          </span>
        </label>

        {error && <p role="alert" className="text-sm font-medium text-red-700">{error}</p>}

        <button type="submit" disabled={pending || !consent} className="btn h-[52px] text-base">
          {pending ? t.sending : t.submit}
        </button>
      </form>
    </main>
  );
}
