import type { SupabaseClient } from "@supabase/supabase-js";
import { isBooking, parseIcal } from "./ical";
import { todayISO } from "./dates";
import type { IcalFeed } from "./types";

export type SyncResult = { feedId: string; created: number; updated: number; cancelled: number; error?: string };

/**
 * Importa as reservas de um calendário iCal:
 * - cria as novas e atualiza as datas das existentes (pelo UID do evento);
 * - cancela as futuras que desapareceram do calendário;
 * - nunca apaga dados de hóspedes nem nomes/números preenchidos à mão.
 */
export async function syncFeed(supabase: SupabaseClient, feed: IcalFeed): Promise<SyncResult> {
  const result: SyncResult = { feedId: feed.id, created: 0, updated: 0, cancelled: 0 };
  try {
    const res = await fetch(feed.url, { cache: "no-store", signal: AbortSignal.timeout(15_000) });
    if (!res.ok) throw new Error(`O calendário respondeu ${res.status}`);
    const events = parseIcal(await res.text()).filter((e) => isBooking(feed.source, e.summary));

    const { data: existing, error } = await supabase
      .from("bookings")
      .select("id, external_uid, check_in, check_out, status")
      .eq("feed_id", feed.id);
    if (error) throw error;
    const byUid = new Map((existing ?? []).map((b) => [b.external_uid as string, b]));
    const seen = new Set<string>();

    for (const ev of events) {
      seen.add(ev.uid);
      const current = byUid.get(ev.uid);
      if (!current) {
        const { error: insErr } = await supabase.from("bookings").insert({
          property_id: feed.property_id,
          feed_id: feed.id,
          source: feed.source,
          external_uid: ev.uid,
          check_in: ev.start,
          check_out: ev.end,
        });
        if (insErr) throw insErr;
        result.created += 1;
      } else if (current.check_in !== ev.start || current.check_out !== ev.end || current.status !== "confirmed") {
        const { error: updErr } = await supabase
          .from("bookings")
          .update({ check_in: ev.start, check_out: ev.end, status: "confirmed" })
          .eq("id", current.id);
        if (updErr) throw updErr;
        result.updated += 1;
      }
    }

    const today = todayISO();
    const gone = (existing ?? []).filter(
      (b) => !seen.has(b.external_uid as string) && b.status === "confirmed" && b.check_out >= today,
    );
    if (gone.length) {
      const { error: canErr } = await supabase
        .from("bookings")
        .update({ status: "cancelled" })
        .in("id", gone.map((b) => b.id));
      if (canErr) throw canErr;
      result.cancelled = gone.length;
    }

    await supabase.from("ical_feeds").update({ last_synced_at: new Date().toISOString(), last_error: null }).eq("id", feed.id);
  } catch (e) {
    result.error = e instanceof Error ? e.message : String(e);
    await supabase.from("ical_feeds").update({ last_error: result.error }).eq("id", feed.id);
  }
  return result;
}
