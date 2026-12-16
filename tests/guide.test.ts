import { describe, expect, it } from "vitest";
import { parseGuide, pickLang, simpleGuide } from "@/lib/guide";

const lang = (t: string) => ({ title: t, sections: [{ title: "Wi-Fi", body: "Rede X" }] });

describe("guia", () => {
  it("lê o JSON mesmo com texto à volta", () => {
    const json = JSON.stringify({ pt: lang("Olá"), en: lang("Hi"), fr: lang("Salut"), es: lang("Hola") });
    expect(parseGuide("Aqui está:\n" + json + "\nFim").en.title).toBe("Hi");
  });
  it("recusa guias sem todas as línguas", () => {
    expect(() => parseGuide(JSON.stringify({ pt: lang("Olá") }))).toThrow();
  });
  it("organiza notas sem IA usando 'Título: texto'", () => {
    const g = simpleGuide("Casa", "Wi-Fi: Rede X / abc123\nnão fumar");
    expect(g.pt.sections).toEqual([{ title: "Wi-Fi", body: "Rede X / abc123" }, { title: "Informação", body: "não fumar" }]);
  });
  it("escolhe a língua do browser", () => {
    expect(pickLang("fr-FR,fr;q=0.9,en;q=0.8")).toBe("fr");
    expect(pickLang("de-DE,de;q=0.9")).toBe("en");
    expect(pickLang("pt-PT")).toBe("pt");
  });
});

describe("guia — uma língua", () => {
  it("lê uma língua devolvida pela IA", async () => {
    const { parseLang } = await import("@/lib/guide");
    expect(parseLang('```json\n{"title":"Hi","sections":[{"title":"Wi-Fi","body":"X"}]}\n```').title).toBe("Hi");
  });
});
