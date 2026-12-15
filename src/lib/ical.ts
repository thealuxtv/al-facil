import ical, { type VEvent } from "node-ical";

export type CalendarEvent = {
  uid: string;
  start: string; // YYYY-MM-DD
  end: string; // YYYY-MM-DD (dia de saída)
  summary: string;
};

function toDay(d: Date & { dateOnly?: boolean }): string {
  if (d.dateOnly) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }
  return d.toISOString().slice(0, 10);
}

export function parseIcal(text: string): CalendarEvent[] {
  const data = ical.sync.parseICS(text);
  const events: CalendarEvent[] = [];
  for (const item of Object.values(data)) {
    if (!item || item.type !== "VEVENT") continue;
    const ev = item as VEvent;
    if (!ev.start || !ev.end || !ev.uid) continue;
    const summary = typeof ev.summary === "string" ? ev.summary : String(ev.summary ?? "");
    events.push({ uid: ev.uid, start: toDay(ev.start), end: toDay(ev.end), summary });
  }
  return events;
}

/**
 * O Airbnb exporta reservas ("Reserved") e bloqueios manuais ("Not available").
 * O Booking exporta tudo como "CLOSED - Not available", sem distinguir, por isso
 * tratamos todos os eventos do Booking como reservas e o proprietário pode cancelar.
 */
export function isBooking(source: "airbnb" | "booking" | "other", summary: string): boolean {
  if (source === "airbnb") return !/not available|indispon/i.test(summary);
  return true;
}
