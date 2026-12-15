const NOT_COUNTRIES = new Set(["EU", "EZ", "UN", "QO", "XA", "XB", "ZZ"]);

/** Lista ISO 3166-1 alfa-2 com nomes na língua pedida, gerada pelo Intl. */
export function countryOptions(locale: string): { code: string; name: string }[] {
  const names = new Intl.DisplayNames([locale], { type: "region" });
  const out: { code: string; name: string }[] = [];
  const A = 65;
  for (let i = 0; i < 26; i++) {
    for (let j = 0; j < 26; j++) {
      const code = String.fromCharCode(A + i, A + j);
      if (NOT_COUNTRIES.has(code)) continue;
      let name: string | undefined;
      try {
        name = names.of(code);
      } catch {
        continue;
      }
      if (name && name !== code) out.push({ code, name });
    }
  }
  return out.sort((a, b) => a.name.localeCompare(b.name, locale));
}

export function countryName(code: string, locale = "pt-PT"): string {
  try {
    return new Intl.DisplayNames([locale], { type: "region" }).of(code) ?? code;
  } catch {
    return code;
  }
}

/** Hóspedes estrangeiros têm boletim SIBA; portugueses só no Livro de Hóspedes. */
export function needsSiba(nationality: string): boolean {
  return nationality.toUpperCase() !== "PT";
}
