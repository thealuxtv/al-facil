import { describe, expect, it } from "vitest";
import { ageOn, nightsBetween } from "@/lib/dates";
import { countryOptions, needsSiba } from "@/lib/countries";
import { toCsv } from "@/lib/siba";

describe("datas", () => {
  it("conta noites, incluindo mudança de hora", () => {
    expect(nightsBetween("2026-03-28", "2026-03-31")).toBe(3);
  });
  it("calcula idade completa", () => {
    expect(ageOn("2000-06-15", "2026-06-14")).toBe(25);
    expect(ageOn("2000-06-15", "2026-06-15")).toBe(26);
  });
});

describe("países e SIBA", () => {
  it("só estrangeiros precisam de boletim", () => {
    expect(needsSiba("PT")).toBe(false);
    expect(needsSiba("DE")).toBe(true);
  });
  it("gera lista de países sem entradas que não são países", () => {
    const list = countryOptions("en-GB");
    expect(list.length).toBeGreaterThan(200);
    expect(list.find((c) => c.code === "PT")?.name).toBe("Portugal");
    expect(list.find((c) => c.code === "EU")).toBeUndefined();
  });
  it("gera CSV com separador ; e escapa aspas", () => {
    const csv = toCsv([
      {
        property: { name: "Casa \"Rio\"", rnal: "123" },
        booking: { check_in: "2026-12-15", check_out: "2026-12-18" },
        guest: {
          id: "g", booking_id: "b", full_name: "Lukas Becker", nationality: "DE", birth_date: "1990-01-01",
          document_type: "passport", document_number: "C01X00T47", document_country: "DE", residence_country: "DE", tax_exempt: false,
        },
      },
    ]);
    const lines = csv.replace("﻿", "").split("\n");
    expect(lines).toHaveLength(2);
    expect(lines[1]).toContain('"Casa ""Rio"""');
    expect(lines[1]).toContain("Passaporte");
  });
});
