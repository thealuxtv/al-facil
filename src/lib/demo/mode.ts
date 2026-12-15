/** Sem Supabase configurado, a app corre em modo demonstração com dados fictícios. */
export const isDemo = !process.env.NEXT_PUBLIC_SUPABASE_URL;
