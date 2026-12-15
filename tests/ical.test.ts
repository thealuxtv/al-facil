import { describe, expect, it } from "vitest";
import { isBooking, parseIcal } from "@/lib/ical";

const AIRBNB = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//Airbnb Inc//Hosting Calendar 1.0//EN
BEGIN:VEVENT
DTSTAMP:20261215T120000Z
DTSTART;VALUE=DATE:20261215
DTEND;VALUE=DATE:20261218
SUMMARY:Reserved
UID:abc123@airbnb.com
END:VEVENT
BEGIN:VEVENT
DTSTAMP:20261215T120000Z
DTSTART;VALUE=DATE:20261224
DTEND;VALUE=DATE:20261226
SUMMARY:Airbnb (Not available)
UID:blk999@airbnb.com
END:VEVENT
END:VCALENDAR`;

describe("parseIcal", () => {
  it("lê datas de dia inteiro sem desvio de fuso", () => {
    const evs = parseIcal(AIRBNB);
    const res = evs.find((e) => e.uid === "abc123@airbnb.com")!;
    expect(res.start).toBe("2026-12-15");
    expect(res.end).toBe("2026-12-18");
  });

  it("ignora bloqueios do Airbnb mas não reservas", () => {
    const evs = parseIcal(AIRBNB).filter((e) => isBooking("airbnb", e.summary));
    expect(evs.map((e) => e.uid)).toEqual(["abc123@airbnb.com"]);
  });

  it("trata eventos do Booking como reservas", () => {
    expect(isBooking("booking", "CLOSED - Not available")).toBe(true);
  });
});
