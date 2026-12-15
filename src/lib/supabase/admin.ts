import { createClient } from "@supabase/supabase-js";
import { isDemo } from "@/lib/demo/mode";
import { createDemoClient } from "@/lib/demo/client";

/**
 * Cliente com a service role: ignora RLS. Usar SÓ no servidor, em rotas que
 * validam o acesso por si (check-in público por token, cron de sincronização).
 */
export function createAdminClient() {
  if (isDemo) return createDemoClient();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Faltam NEXT_PUBLIC_SUPABASE_URL ou SUPABASE_SERVICE_ROLE_KEY");
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}
