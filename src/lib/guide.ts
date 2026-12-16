import { z } from "zod";

export const GUIDE_LANGS = ["pt", "en", "fr", "es"] as const;
export type GuideLang = (typeof GUIDE_LANGS)[number];
export const LANG_LABEL: Record<GuideLang, string> = { pt: "PT", en: "EN", fr: "FR", es: "ES" };

const sectionSchema = z.object({ title: z.string().min(1).max(80), body: z.string().min(1).max(2000) });
const langSchema = z.object({ title: z.string().min(1).max(120), sections: z.array(sectionSchema).min(1).max(12) });
export const guideSchema = z.object({ pt: langSchema, en: langSchema, fr: langSchema, es: langSchema });
export type GuideContent = z.infer<typeof guideSchema>;

const LANG_NAME: Record<GuideLang, string> = {
  pt: "português de Portugal",
  en: "inglês",
  fr: "francês",
  es: "espanhol de Espanha",
};

function systemPrompt(lang: GuideLang) {
  return `És um assistente que escreve guias para hóspedes de Alojamento Local em Portugal.
Recebes notas soltas do anfitrião e devolves APENAS um objeto JSON válido, sem texto antes ou depois, com esta forma:
{"title":"…","sections":[{"title":"…","body":"…"}]}
Regras:
- Escreve tudo em ${LANG_NAME[lang]}.
- Usa só a informação das notas. Não inventes moradas, códigos, horários, preços, nomes ou recomendações.
- A única exceção: podes acrescentar o número europeu de emergência 112 numa secção de emergência, que fica sempre em último.
- Organiza em secções curtas, por esta ordem quando existirem: chegada e saída, acesso e chaves, Wi-Fi, regras da casa, lixo e reciclagem, estacionamento e transportes, sugestões do anfitrião, contactos e emergência.
- Escreve frases claras e simpáticas. Mantém exatamente códigos, palavras-passe, números e nomes próprios.
- "title" é uma frase de boas-vindas curta com o nome da casa.`;
}

async function generateOne(key: string, lang: GuideLang, propertyName: string, notes: string) {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" },
    body: JSON.stringify({
      model: process.env.ANTHROPIC_MODEL ?? "claude-haiku-5-5",
      max_tokens: 1500,
      system: systemPrompt(lang),
      messages: [{ role: "user", content: `Nome da casa: ${propertyName}\n\nNotas do anfitrião:\n${notes}` }],
    }),
    signal: AbortSignal.timeout(25_000),
  });
  if (!res.ok) throw new Error(`A IA respondeu ${res.status}`);
  const data = (await res.json()) as { content?: { type: string; text?: string }[] };
  const text = (data.content ?? []).filter((c) => c.type === "text").map((c) => c.text ?? "").join("");
  return parseLang(text);
}

/**
 * Gera o guia com a API da Anthropic: as 4 línguas em paralelo, para caber no tempo
 * máximo das funções do Netlify. Devolve null se a chave não estiver configurada.
 */
export async function generateWithAI(propertyName: string, notes: string): Promise<GuideContent | null> {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return null;
  const [pt, en, fr, es] = await Promise.all(GUIDE_LANGS.map((l) => generateOne(key, l, propertyName, notes)));
  return { pt, en, fr, es };
}

function extractJson(text: string): unknown {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end <= start) throw new Error("A IA não devolveu um guia válido.");
  return JSON.parse(text.slice(start, end + 1));
}

/** Extrai e valida uma língua do guia devolvida pela IA. */
export function parseLang(text: string) {
  return langSchema.parse(extractJson(text));
}

/** Extrai e valida o JSON devolvido pela IA. */
export function parseGuide(text: string): GuideContent {
  return guideSchema.parse(extractJson(text));
}

/** Sem IA: organiza as notas numa secção por linha "Título: texto", sem traduzir. */
export function simpleGuide(propertyName: string, notes: string): GuideContent {
  const lines = notes.split("\n").map((l) => l.trim()).filter(Boolean);
  const sections = lines.map((l) => {
    const i = l.indexOf(":");
    return i > 0 && i < 40
      ? { title: l.slice(0, i).trim(), body: l.slice(i + 1).trim() || l }
      : { title: "Informação", body: l };
  });
  const lang = { title: propertyName, sections: sections.length ? sections.slice(0, 12) : [{ title: "Informação", body: "—" }] };
  return { pt: lang, en: lang, fr: lang, es: lang };
}

/** Língua preferida do browser do hóspede (cabeçalho Accept-Language). */
export function pickLang(acceptLanguage: string | null): GuideLang {
  for (const part of (acceptLanguage ?? "").split(",")) {
    const code = part.trim().slice(0, 2).toLowerCase();
    if ((GUIDE_LANGS as readonly string[]).includes(code)) return code as GuideLang;
  }
  return "en";
}
