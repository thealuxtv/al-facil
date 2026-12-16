import { describe, expect, it } from "vitest";
import { formatPhone, langFromPhone, normalizePhone, waLink } from "@/lib/whatsapp";
import { dueDate, dueToday, planMessages, untilDate, type PlanBooking } from "@/lib/guest-messages";

describe("normalizePhone", () => {
  it("aceita formatos comuns", () => {
    expect(normalizePhone("+351 912 345 678")).toBe("351912345678");
    expect(normalizePhone("00351912345678")).toBe("351912345678");
    expect(normalizePhone("912345678")).toBe("351912345678");
    expect(normalizePhone("+44 (7700) 900-123")).toBe("447700900123");
  });
  it("rejeita o que não é número", () => {
    expect(normalizePhone("abc")).toBeNull();
    expect(normalizePhone("123")).toBeNull();
    expect(normalizePhone("")).toBeNull();
  });
});

describe("links e língua", () => {
  it("monta o link wa.me com o texto codificado", () => {
    expect(waLink("351912345678", "Olá Ana!\nAté já")).toBe("https://wa.me/351912345678?text=Ol%C3%A1%20Ana!%0AAt%C3%A9%20j%C3%A1");
  });
  it("formata números portugueses", () => {
    expect(formatPhone("351912345678")).toBe("+351 912 345 678");
    expect(formatPhone("447700900123")).toBe("+447700900123");
  });
  it("deduz a língua pelo indicativo", () => {
    expect(langFromPhone("351912345678")).toBe("pt");
    expect(langFromPhone("5511987654321")).toBe("pt");
    expect(langFromPhone("447700900123")).toBe("en");
  });
});

describe("plano de mensagens", () => {
  const b: PlanBooking = {
    id: "b1", check_in: "2026-12-20", check_out: "2026-12-23", guest_name: null, guest_phone: "+447700900123",
    checkin_token: "t".repeat(36), checkin_completed_at: null, source: "airbnb",
    property: { id: "p1", name: "Casa do Rio", checkin_time: "15:00:00", checkout_time: "11:00:00" },
    guests: [],
  };
  it("calcula o dia de envio de cada mensagem", () => {
    expect(dueDate("chegada", b.check_in, b.check_out)).toBe("2026-12-18");
    expect(dueDate("saida", b.check_in, b.check_out)).toBe("2026-12-22");
    expect(dueDate("avaliacao", b.check_in, b.check_out)).toBe("2026-12-24");
    expect(untilDate("boasvindas", b.check_in, b.check_out)).toBe("2026-12-21");
  });
  it("preenche os dados e só mostra o que toca no dia", () => {
    const plan = planMessages(b, { templates: [], base: "https://x.pt", guideToken: null, sent: [] });
    expect(plan.find((m) => m.kind === "confirmacao")!.text.en).toContain("https://x.pt/c/" + "t".repeat(36));
    expect(dueToday(plan, "2026-12-18").map((m) => m.kind)).toEqual(["confirmacao", "chegada"]);
    expect(dueToday(plan, "2026-12-21").map((m) => m.kind)).toEqual(["confirmacao", "boasvindas"]);
  });
  it("não repete o que já foi enviado", () => {
    const plan = planMessages(b, { templates: [], base: "", guideToken: null, sent: [{ kind: "chegada", created_at: "x" }] });
    expect(dueToday(plan, "2026-12-18").map((m) => m.kind)).toEqual(["confirmacao"]);
  });
});
