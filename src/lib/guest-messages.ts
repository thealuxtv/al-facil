import { addDays, todayISO } from "./dates";
import { DEFAULT_TEMPLATES, KIND_INFO, MESSAGE_KINDS, formatDatePt, langFor, renderTemplate, type MessageKind, type MsgLang } from "./messages";
import { langFromPhone, normalizePhone } from "./whatsapp";

export type TemplateRow = { kind: string; enabled: boolean; body_pt: string; body_en: string };

export type PlanBooking = {
  id: string;
  check_in: string;
  check_out: string;
  guest_name: string | null;
  guest_phone: string | null;
  checkin_token: string;
  checkin_completed_at: string | null;
  source: string;
  property: { id: string; name: string; checkin_time?: string | null; checkout_time?: string | null };
  guests: { full_name: string; nationality: string }[];
};

export type PlannedMessage = {
  kind: MessageKind;
  title: string;
  /** Dia em que a mensagem deve ser enviada */
  due: string;
  /** Último dia em que ainda faz sentido enviá-la */
  until: string;
  text: Record<MsgLang, string>;
  sentAt: string | null;
};

/** Dia de envio de cada mensagem, relativo às datas da reserva. */
export function dueDate(kind: MessageKind, checkIn: string, checkOut: string, today = todayISO()): string {
  switch (kind) {
    case "confirmacao": return today < checkIn ? today : checkIn;
    case "chegada": return addDays(checkIn, -2);
    case "boasvindas": return checkIn;
    case "saida": return addDays(checkOut, -1);
    case "avaliacao": return addDays(checkOut, 1);
  }
}

/** Último dia útil de cada mensagem (depois disso já não faz sentido). */
export function untilDate(kind: MessageKind, checkIn: string, checkOut: string): string {
  switch (kind) {
    case "confirmacao": return addDays(checkOut, -1);
    case "chegada": return addDays(checkIn, -1); // no próprio dia vão as boas-vindas
    case "boasvindas": return addDays(checkIn, 1);
    case "saida": return addDays(checkOut, -1);
    case "avaliacao": return addDays(checkOut, 3);
  }
}

/** Língua do hóspede: nacionalidade do check-in, senão indicativo do telemóvel, senão a da plataforma. */
export function guestLang(b: PlanBooking): MsgLang {
  if (b.guests[0]) return langFor(b.guests[0].nationality);
  return langFromPhone(normalizePhone(b.guest_phone)) ?? (b.source === "manual" ? "pt" : "en");
}

/** Todas as mensagens de uma reserva, já preenchidas, com o dia de envio e se já foram enviadas. */
export function planMessages(
  b: PlanBooking,
  opts: { templates: TemplateRow[]; base: string; guideToken: string | null; sent: { kind: string; created_at: string }[] },
): PlannedMessage[] {
  const tpl = new Map(opts.templates.map((t) => [t.kind, t]));
  const vars = (lang: MsgLang) => ({
    nome: (b.guests[0]?.full_name ?? b.guest_name ?? "").split(" ")[0] || (lang === "pt" ? "olá" : "there"),
    casa: b.property.name,
    entrada: formatDatePt(b.check_in, lang),
    saida: formatDatePt(b.check_out, lang),
    hora_entrada: (b.property.checkin_time ?? "15:00").slice(0, 5),
    hora_saida: (b.property.checkout_time ?? "11:00").slice(0, 5),
    link_checkin: `${opts.base}/c/${b.checkin_token}`,
    link_guia: opts.guideToken ? `${opts.base}/g/${opts.guideToken}` : "",
  });
  const out: PlannedMessage[] = [];
  for (const kind of MESSAGE_KINDS) {
    const t = tpl.get(kind);
    if (t && !t.enabled) continue;
    // Depois de o hóspede fazer o check-in, a mensagem com o link deixa de fazer sentido
    if (kind === "confirmacao" && b.checkin_completed_at && !opts.sent.some((s) => s.kind === kind)) continue;
    out.push({
      kind,
      title: KIND_INFO[kind].title,
      due: dueDate(kind, b.check_in, b.check_out),
      until: untilDate(kind, b.check_in, b.check_out),
      text: {
        pt: renderTemplate(t?.body_pt ?? DEFAULT_TEMPLATES[kind].pt, vars("pt")),
        en: renderTemplate(t?.body_en ?? DEFAULT_TEMPLATES[kind].en, vars("en")),
      },
      sentAt: opts.sent.find((s) => s.kind === kind)?.created_at ?? null,
    });
  }
  return out;
}

/** Mensagens por enviar cuja data já chegou e que ainda fazem sentido hoje. */
export function dueToday(plan: PlannedMessage[], today = todayISO()): PlannedMessage[] {
  return plan.filter((m) => !m.sentAt && m.due <= today && today <= m.until);
}
