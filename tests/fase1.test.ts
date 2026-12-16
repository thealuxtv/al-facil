import { describe, expect, it } from "vitest";
import { cleaningWindow, planCleanings } from "@/lib/cleanings";
import { nightsInMonth, totals, yearlyReport } from "@/lib/reports";

describe("planCleanings", () => {
  const props = [{ id: "p1", cleaning_price: 35, default_cleaner_id: "c1" }];
  it("cria uma limpeza no dia da saída com o valor e o responsável da casa", () => {
    const plan = planCleanings([{ id: "b1", property_id: "p1", check_in: "2026-12-15", check_out: "2026-12-18", status: "confirmed" }], props, []);
    expect(plan.create).toEqual([{ property_id: "p1", booking_id: "b1", date: "2026-12-18", price: 35, cleaner_id: "c1" }]);
  });
  it("não duplica e apaga a limpeza de reserva cancelada", () => {
    const plan = planCleanings(
      [
        { id: "b1", property_id: "p1", check_in: "2026-12-15", check_out: "2026-12-18", status: "confirmed" },
        { id: "b2", property_id: "p1", check_in: "2026-12-20", check_out: "2026-12-22", status: "cancelled" },
      ],
      props,
      [{ id: "x1", booking_id: "b1", status: "scheduled" }, { id: "x2", booking_id: "b2", status: "scheduled" }],
    );
    expect(plan.create).toEqual([]);
    expect(plan.remove).toEqual(["x2"]);
  });
  it("não apaga limpezas já feitas", () => {
    const plan = planCleanings([{ id: "b2", property_id: "p1", check_in: "2026-12-20", check_out: "2026-12-22", status: "cancelled" }], props,
      [{ id: "x2", booking_id: "b2", status: "done" }]);
    expect(plan.remove).toEqual([]);
  });
  it("descreve a janela de limpeza", () => {
    expect(cleaningWindow("11:00:00", "15:00:00", true)).toBe("11:00 – 15:00");
    expect(cleaningWindow("11:00:00", "15:00:00", false)).toBe("a partir das 11:00 · sem entrada no dia");
  });
});

describe("relatórios", () => {
  it("reparte as noites pelos meses", () => {
    expect(nightsInMonth("2026-01-30", "2026-02-03", 2026, 1)).toBe(2);
    expect(nightsInMonth("2026-01-30", "2026-02-03", 2026, 2)).toBe(2);
  });
  it("calcula receita, custos, lucro e ocupação", () => {
    const rows = yearlyReport(
      2026,
      1,
      [
        { property_id: "p", check_in: "2026-01-10", check_out: "2026-01-13", total_amount: 300, platform_fee: 45 },
        { property_id: "p", check_in: "2026-01-20", check_out: "2026-01-21", total_amount: null, platform_fee: null },
      ],
      [{ property_id: "p", date: "2026-01-13", amount: 35 }],
      [{ property_id: "p", date: "2026-01-05", amount: 20.5 }],
    );
    const jan = rows[0];
    expect(jan.revenue).toBe(30000);
    expect(jan.profit).toBe(30000 - 4500 - 3500 - 2050);
    expect(jan.bookedNights).toBe(4);
    expect(jan.availableNights).toBe(31);
    expect(jan.missingAmounts).toBe(1);
    expect(totals(rows).revenue).toBe(30000);
  });
});
