import { notFound } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { cleaningWindow } from "@/lib/cleanings";
import { addDays, shortDate, todayISO } from "@/lib/dates";
import { CleaningCard } from "./CleaningCard";

export const dynamic = "force-dynamic";
export const metadata = { title: "Agenda de limpezas", robots: { index: false } };

type Row = {
  id: string;
  date: string;
  status: "scheduled" | "done";
  property_id: string;
  property: { name: string; address: string | null; checkin_time: string; checkout_time: string; cleaning_checklist: string };
};

const LONG = new Intl.DateTimeFormat("pt-PT", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });

export default async function AgendaPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (!/^[a-f0-9]{36}$/.test(token)) notFound();
  const supabase = createAdminClient();
  const { data: cleaner } = await supabase.from("cleaners").select("id, name").eq("access_token", token).single();
  if (!cleaner) notFound();

  const today = todayISO();
  const until = addDays(today, 14);
  const { data } = await supabase
    .from("cleanings")
    .select("id, date, status, property_id, property:properties(name, address, checkin_time, checkout_time, cleaning_checklist)")
    .eq("cleaner_id", cleaner.id)
    .gte("date", addDays(today, -1))
    .lte("date", until)
    .order("date");
  const rows = (data ?? []) as unknown as Row[];

  const propertyIds = [...new Set(rows.map((r) => r.property_id))];
  const { data: arrivals } = propertyIds.length
    ? await supabase.from("bookings").select("property_id, check_in").eq("status", "confirmed").in("property_id", propertyIds).gte("check_in", addDays(today, -1)).lte("check_in", until)
    : { data: [] as { property_id: string; check_in: string }[] };
  const arrivalSet = new Set((arrivals ?? []).map((a) => `${a.property_id}|${a.check_in}`));

  const todays = rows.filter((r) => r.date === today);
  const upcoming = rows.filter((r) => r.date > today);

  const card = (r: Row) => (
    <CleaningCard
      key={r.id}
      token={token}
      id={r.id}
      title={r.property.name}
      when={r.date === today ? "Hoje" : LONG.format(new Date(r.date + "T00:00:00Z"))}
      window={cleaningWindow(r.property.checkout_time, r.property.checkin_time, arrivalSet.has(`${r.property_id}|${r.date}`))}
      address={r.property.address}
      checklist={r.property.cleaning_checklist.split("\n").map((l) => l.trim()).filter(Boolean)}
      done={r.status === "done"}
    />
  );

  return (
    <main className="mx-auto min-h-screen max-w-lg bg-canvas pb-10">
      <header className="border-b border-line bg-white px-5 py-5">
        <p className="text-[13px] text-muted">Olá, {cleaner.name} · {shortDate(today)}</p>
        <h1 className="text-[22px] font-bold">Agenda de limpezas</h1>
      </header>
      <div className="flex flex-col gap-4 p-4">
        <h2 className="text-sm font-bold uppercase tracking-wide text-muted">Hoje</h2>
        {todays.length ? todays.map(card) : <p className="text-sm text-muted">Sem limpezas hoje.</p>}
        <h2 className="pt-2 text-sm font-bold uppercase tracking-wide text-muted">Próximos 14 dias</h2>
        {upcoming.length ? upcoming.map(card) : <p className="text-sm text-muted">Sem limpezas marcadas.</p>}
      </div>
    </main>
  );
}
