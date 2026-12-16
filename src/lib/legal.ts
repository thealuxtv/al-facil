/**
 * Dados do responsável pelo AL Fácil, usados nos Termos e na Política de Privacidade.
 * Os valores entre [ ] ainda faltam preencher e aparecem destacados nas páginas.
 */
export const LEGAL = {
  /** Nome completo (empresário em nome individual) ou denominação da empresa */
  owner: "[Nome completo ou empresa]",
  nif: "[NIF]",
  address: "[Morada]",
  email: "[email de contacto]",
  /** Região do projeto no Supabase (Project Settings → General), por exemplo "Frankfurt, Alemanha" */
  dbRegion: "[região do Supabase]",
  updated: "16 de dezembro de 2026",
};

export const isPlaceholder = (v: string) => v.startsWith("[");
