import { createClient } from "@supabase/supabase-js";
import { SUPABASE_URL, supabaseSecretKey } from "./env";
import { isDemo } from "@/lib/demo/mode";
import { createDemoClient } from "@/lib/demo/client";

/**
 * Cliente com a service role: ignora RLS. Usar SÓ no servidor, em rotas que
 * validam o acesso por si (check-in público por token, cron de sincronização).
 */
export function createAdminClient() {
  if (isDemo) return createDemoClient();
  const key = supabaseSecretKey();
  if (!SUPABASE_URL || !key) throw new Error("Faltam NEXT_PUBLIC_SUPABASE_URL ou a chave secreta (SUPABASE_SECRET_KEY / SUPABASE_SERVICE_ROLE_KEY)");
  return createClient(SUPABASE_URL, key, { auth: { persistSession: false, autoRefreshToken: false } });
}
