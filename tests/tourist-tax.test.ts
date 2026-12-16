import { describe, expect, it } from "vitest";
import { calculateTouristTax } from "@/lib/tourist-tax";

const porto = { amount_per_night: 3, max_nights: 7, exempt_age_up_to: 12 };
const gaia = { amount_per_night: 3, max_nights: 7, exempt_age_up_to: 15 };

describe("calculateTouristTax", () => {
  it("2 adultos, 3 noites a 3 € = 18 €", () => {
    const r = calculateTouristTax(porto, { check_in: "2026-12-15", check_out: "2026-12-18", num_guests: 2 }, [
      { birth_date: "1990-01-01" },
      { birth_date: "1992-05-10" },
    ]);
    expect(r.totalCents).toBe(1800);
    expect(r.estimated).toBe(false);
  });

  it("limita às 7 noites seguidas", () => {
    const r = calculateTouristTax(porto, { check_in: "2026-12-01", check_out: "2026-12-11", num_guests: 1 }, [
      { birth_date: "1990-01-01" },
    ]);
    expect(r.nights).toBe(10);
    expect(r.taxableNights).toBe(7);
    expect(r.totalCents).toBe(2100);
  });

  it("isenta crianças até à idade da regra (idade no dia da entrada)", () => {
    const r = calculateTouristTax(porto, { check_in: "2026-12-15", check_out: "2026-12-17", num_guests: 3 }, [
      { birth_date: "1985-03-03" },
      { birth_date: "2013-12-16" }, // 12 anos à entrada → isento
      { birth_date: "2012-12-15" }, // faz 14 anos no dia → paga
    ]);
    expect(r.exemptGuests).toBe(1);
    expect(r.totalCents).toBe(2 * 2 * 300);
  });

  it("estima quando faltam hóspedes", () => {
    const r = calculateTouristTax(porto, { check_in: "2026-12-15", check_out: "2026-12-16", num_guests: 4 }, []);
    expect(r.totalCents).toBe(1200);
    expect(r.estimated).toBe(true);
  });

  it("respeita isenção manual", () => {
    const r = calculateTouristTax(porto, { check_in: "2026-12-15", check_out: "2026-12-16", num_guests: 1 }, [
      { birth_date: "1980-01-01", tax_exempt: true },
    ]);
    expect(r.totalCents).toBe(0);
  });

  it("evita erros de vírgula flutuante", () => {
    const r = calculateTouristTax({ amount_per_night: 2.5, max_nights: null, exempt_age_up_to: null },
      { check_in: "2026-01-01", check_out: "2026-01-04", num_guests: 3 }, []);
    expect(r.totalCents).toBe(2250);
  });

  it("Gaia: paga a partir dos 16 anos", () => {
    const r = calculateTouristTax(gaia, { check_in: "2026-12-15", check_out: "2026-12-17", num_guests: 2 }, [
      { birth_date: "2011-01-01" }, // 15 anos → isento
      { birth_date: "2010-12-15" }, // faz 16 no dia da entrada → paga
    ]);
    expect(r.exemptGuests).toBe(1);
    expect(r.totalCents).toBe(600);
  });
});
