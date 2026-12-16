/**
 * Chaves do Supabase. Aceita os nomes novos (publishable / secret) e os antigos (anon / service_role).
 * As variáveis NEXT_PUBLIC_ têm de ser lidas pelo nome completo para o Next.js as incluir no build.
 */
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";

export const SUPABASE_PUBLIC_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

export function supabaseSecretKey(): string | undefined {
  return process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
}
