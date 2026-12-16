import { NextResponse, type NextRequest } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { syncFeed } from "@/lib/sync";
import { ensureCleanings } from "@/lib/cleanings";
import { runDailyMessages } from "@/lib/notify";
import { addDays, todayISO } from "@/lib/dates";
import type { IcalFeed } from "@/lib/types";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/**
 * Tarefa diária (chamada pelo GitHub Actions, .github/workflows/daily-sync.yml): sincroniza todos os calendários e apaga os
 * dados de hóspedes com mais de um ano (prazo de conservação).
 * Protegida pelo cabeçalho Authorization: Bearer <CRON_SECRET>.
 */
export async function GET(req: NextRequest) {
  // Ignora espaços e mudanças de linha que vêm com o copiar/colar dos valores
  const secret = process.env.CRON_SECRET?.trim();
  const given = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "").trim();
  if (!secret || given !== secret) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const supabase = createAdminClient();
  const { data: feeds, error } = await supabase.from("ical_feeds").select("*");
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  // Em paralelo, 5 de cada vez: as funções do Netlify têm um limite de tempo curto.
  const list = (feeds ?? []) as IcalFeed[];
  const results = [];
  for (let i = 0; i < list.length; i += 5) {
    results.push(...(await Promise.all(list.slice(i, i + 5).map((f) => syncFeed(supabase, f)))));
  }

  // Limpezas das reservas novas ou canceladas
  await ensureCleanings(supabase);

  // Conservação: dados dos hóspedes de reservas que terminaram há mais de 1 ano.
  const cutoff = addDays(todayISO(), -365);
  const { data: old } = await supabase.from("bookings").select("id").lt("check_out", cutoff);
  let purged = 0;
  if (old?.length) {
    const { count } = await supabase
      .from("guests")
      .delete({ count: "exact" })
      .in("booking_id", old.map((b) => b.id));
    purged = count ?? 0;
  }

  // Mensagens automáticas aos hóspedes e resumo diário aos proprietários
  let messages: Awaited<ReturnType<typeof runDailyMessages>> | { error: string };
  try {
    messages = await runDailyMessages(supabase, todayISO());
  } catch (e) {
    messages = { error: e instanceof Error ? e.message : String(e) };
  }

  return NextResponse.json({
    messages,
    feeds: results.length,
    errors: results.filter((r) => r.error).length,
    created: results.reduce((s, r) => s + r.created, 0),
    cancelled: results.reduce((s, r) => s + r.cancelled, 0),
    purgedGuests: purged,
  });
}
