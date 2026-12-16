import { describe, expect, it } from "vitest";
import { dueKinds, langFor, renderTemplate } from "@/lib/messages";
import { textToHtml } from "@/lib/email";
import { addDays } from "@/lib/dates";

const vars = { nome: "Ana", casa: "Casa", entrada: "1", saida: "2", hora_entrada: "15:00", hora_saida: "11:00", link_checkin: "L", link_guia: "G" };

describe("mensagens", () => {
  it("substitui variáveis e mantém as desconhecidas", () => {
    expect(renderTemplate("Olá {nome}, {casa} às {hora_entrada} {x}", vars)).toBe("Olá Ana, Casa às 15:00 {x}");
  });
  it("escolhe a língua pela nacionalidade", () => {
    expect(langFor("PT")).toBe("pt");
    expect(langFor("BR")).toBe("pt");
    expect(langFor("DE")).toBe("en");
    expect(langFor(null)).toBe("en");
  });
  it("sabe que mensagens tocam em cada dia", () => {
    expect(dueKinds("2026-12-16", "2026-12-18", "2026-12-20", addDays)).toEqual(["chegada"]);
    expect(dueKinds("2026-12-18", "2026-12-18", "2026-12-20", addDays)).toEqual(["boasvindas"]);
    expect(dueKinds("2026-12-19", "2026-12-18", "2026-12-20", addDays)).toEqual(["saida"]);
    expect(dueKinds("2026-12-21", "2026-12-18", "2026-12-20", addDays)).toEqual(["avaliacao"]);
    expect(dueKinds("2026-12-18", "2026-12-18", "2026-12-19", addDays)).toEqual(["boasvindas", "saida"]);
  });
  it("converte texto em HTML seguro com links", () => {
    const html = textToHtml("<b>olá</b>\nhttps://x.pt/a?b=1");
    expect(html).toContain("&lt;b&gt;olá&lt;/b&gt;<br>");
    expect(html).toContain('<a href="https://x.pt/a?b=1">');
  });
});
