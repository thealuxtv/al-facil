import Link from "next/link";
import { addDays, nightsBetween } from "@/lib/dates";

type GridBooking = { id: string; property_id: string; check_in: string; check_out: string; source: string; label: string };

const COLORS: Record<string, string> = {
  airbnb: "bg-[#e0533f]",
  booking: "bg-[#4f86d9]",
  manual: "bg-[#0f766e]",
  other: "bg-[#646d82]",
};
const WD = ["D", "S", "T", "Q", "Q", "S", "S"];

/** Calendário de ocupação: uma linha por casa, um bloco por reserva. */
export function OccupancyGrid({ start, days, properties, bookings }: {
  start: string;
  days: number;
  properties: { id: string; name: string }[];
  bookings: GridBooking[];
}) {
  const dates = Array.from({ length: days }, (_, i) => addDays(start, i));
  const end = addDays(start, days);
  return (
    <div className="flex flex-col gap-3">
      <div className="overflow-x-auto">
        <div className="grid min-w-[760px] gap-y-2 text-xs" style={{ gridTemplateColumns: `170px repeat(${days}, minmax(0, 1fr))` }}>
          <span />
          {dates.map((d, i) => {
            const wd = new Date(d + "T00:00:00Z").getUTCDay();
            return (
              <span key={d} className={`text-center ${i === 0 ? "font-bold text-ink" : wd === 0 || wd === 6 ? "text-[#8a93a6]" : "text-muted"}`}>
                {WD[wd]} {Number(d.slice(8))}
              </span>
            );
          })}
          {properties.map((p, row) => {
            const r = row + 2;
            return [
              <span key={`n-${p.id}`} className="self-center truncate pr-2 text-[13px] font-semibold" style={{ gridColumn: 1, gridRow: r }}>{p.name}</span>,
              <div key={`bg-${p.id}`} className="h-10 rounded-lg bg-canvas" style={{ gridColumn: `2 / ${days + 2}`, gridRow: r }} />,
              ...bookings
                .filter((b) => b.property_id === p.id && b.check_out > start && b.check_in < end)
                .map((b) => {
                  const from = Math.max(0, nightsBetween(start, b.check_in));
                  const to = Math.min(days, nightsBetween(start, b.check_out));
                  const openLeft = b.check_in < start;
                  const openRight = b.check_out > end;
                  return (
                    <Link key={b.id} href={`/reservas/${b.id}`} title={`${b.label} · ${b.check_in} → ${b.check_out}`}
                      className={`flex h-10 items-center overflow-hidden whitespace-nowrap px-2.5 font-semibold text-white hover:opacity-90 ${COLORS[b.source] ?? COLORS.other} ${openLeft ? "rounded-r-lg" : openRight ? "rounded-l-lg" : "rounded-lg"}`}
                      style={{ gridColumn: `${from + 2} / ${to + 2}`, gridRow: r }}>
                      {b.label}
                    </Link>
                  );
                }),
            ];
          })}
        </div>
      </div>
      <div className="flex flex-wrap gap-4 text-xs text-[#4a5468]">
        {[["airbnb", "Airbnb"], ["booking", "Booking.com"], ["manual", "Manual"], ["other", "Outra"]].map(([k, l]) => (
          <span key={k} className="flex items-center gap-1.5"><span className={`h-3 w-3 rounded ${COLORS[k]}`} />{l}</span>
        ))}
      </div>
    </div>
  );
}
