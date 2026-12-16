export const MESSAGE_KINDS = ["confirmacao", "chegada", "boasvindas", "saida", "avaliacao"] as const;
export type MessageKind = (typeof MESSAGE_KINDS)[number];
export type MsgLang = "pt" | "en";

export const KIND_INFO: Record<MessageKind, { title: string; when: string; auto: boolean }> = {
  confirmacao: { title: "Confirmação e check-in", when: "Para copiar e enviar pela plataforma logo após a reserva", auto: false },
  chegada: { title: "Instruções de chegada", when: "Email automático 2 dias antes da entrada", auto: true },
  boasvindas: { title: "Boas-vindas", when: "Email automático no dia da entrada", auto: true },
  saida: { title: "Lembrete de saída", when: "Email automático na véspera da saída", auto: true },
  avaliacao: { title: "Pedido de avaliação", when: "Email automático no dia a seguir à saída", auto: true },
};

export const DEFAULT_TEMPLATES: Record<MessageKind, Record<MsgLang, string>> = {
  confirmacao: {
    pt: "Olá {nome}!\n\nObrigado pela reserva na {casa}, de {entrada} a {saida}. A lei portuguesa pede os dados de todos os hóspedes antes da chegada. Demora 2 minutos:\n{link_checkin}\n\nAté breve!",
    en: "Hi {nome}!\n\nThank you for booking {casa} from {entrada} to {saida}. Portuguese law requires the details of every guest before arrival. It takes 2 minutes:\n{link_checkin}\n\nSee you soon!",
  },
  chegada: {
    pt: "Olá {nome},\n\nFaltam 2 dias! A entrada na {casa} é a partir das {hora_entrada}. No guia da casa tens o acesso, o Wi-Fi e as nossas sugestões:\n{link_guia}\n\nBoa viagem!",
    en: "Hi {nome},\n\nOnly 2 days to go! Check-in at {casa} is from {hora_entrada}. The house guide has access details, Wi-Fi and our tips:\n{link_guia}\n\nSafe travels!",
  },
  boasvindas: {
    pt: "Bem-vindo(a) à {casa}, {nome}!\n\nSe precisar de alguma coisa, responda a este email. Boa estadia!\n{link_guia}",
    en: "Welcome to {casa}, {nome}!\n\nIf you need anything, just reply to this email. Enjoy your stay!\n{link_guia}",
  },
  saida: {
    pt: "Olá {nome},\n\nAmanhã é o dia da saída, até às {hora_saida}. Por favor deixe a chave no sítio combinado. Obrigado pela estadia!",
    en: "Hi {nome},\n\nTomorrow is check-out day, by {hora_saida}. Please leave the key where agreed. Thank you for staying with us!",
  },
  avaliacao: {
    pt: "Olá {nome},\n\nEsperamos que tenha gostado da {casa}. Uma avaliação na plataforma onde reservou ajuda-nos muito. Obrigado e volte sempre!",
    en: "Hi {nome},\n\nWe hope you enjoyed {casa}. A review on the platform where you booked helps us a lot. Thank you and come back soon!",
  },
};

export const SUBJECTS: Record<MessageKind, Record<MsgLang, string>> = {
  confirmacao: { pt: "A sua reserva na {casa}", en: "Your booking at {casa}" },
  chegada: { pt: "Chegada à {casa}: tudo o que precisa", en: "Arriving at {casa}: everything you need" },
  boasvindas: { pt: "Bem-vindo(a) à {casa}", en: "Welcome to {casa}" },
  saida: { pt: "Amanhã é o dia da saída", en: "Check-out is tomorrow" },
  avaliacao: { pt: "Obrigado pela estadia na {casa}", en: "Thank you for staying at {casa}" },
};

export const VARIABLES = ["{nome}", "{casa}", "{entrada}", "{saida}", "{hora_entrada}", "{hora_saida}", "{link_checkin}", "{link_guia}"];

export type TemplateVars = {
  nome: string;
  casa: string;
  entrada: string;
  saida: string;
  hora_entrada: string;
  hora_saida: string;
  link_checkin: string;
  link_guia: string;
};

/** Substitui as variáveis {…} conhecidas; as desconhecidas ficam como estão. */
export function renderTemplate(body: string, vars: TemplateVars): string {
  return body.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? vars[k as keyof TemplateVars] : m));
}

/** Português para hóspedes portugueses e brasileiros; inglês para os restantes. */
export function langFor(nationality: string | null | undefined): MsgLang {
  return nationality && ["PT", "BR", "AO", "MZ", "CV"].includes(nationality.toUpperCase()) ? "pt" : "en";
}

/** Qual mensagem automática toca hoje a uma reserva (ou nenhuma). */
export function dueKinds(today: string, checkIn: string, checkOut: string, addDays: (d: string, n: number) => string): MessageKind[] {
  const out: MessageKind[] = [];
  if (addDays(today, 2) === checkIn) out.push("chegada");
  if (today === checkIn) out.push("boasvindas");
  if (addDays(today, 1) === checkOut) out.push("saida");
  if (addDays(today, -1) === checkOut) out.push("avaliacao");
  return out;
}

export function formatDatePt(day: string, lang: MsgLang): string {
  return new Intl.DateTimeFormat(lang === "pt" ? "pt-PT" : "en-GB", { day: "numeric", month: "long", timeZone: "UTC" }).format(
    new Date(day + "T00:00:00Z"),
  );
}
