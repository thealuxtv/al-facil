/**
 * Dados fictícios do modo demonstração (sem Supabase).
 * Vivem em memória enquanto o servidor está ligado e voltam ao início quando reinicia.
 */

type Row = Record<string, unknown> & { id: string };
export type DemoDb = Record<string, Row[]>;

const now = () => new Date().toISOString();
const day = (offset: number) => new Date(Date.now() + offset * 86_400_000).toISOString().slice(0, 10);
const hex = (n: number) => Array.from({ length: n }, () => Math.floor(Math.random() * 16).toString(16)).join("");

function seed(): DemoDb {
  const rules = [
    { id: "rule-porto", municipality: "Porto", amount_per_night: 3, max_nights: 7, exempt_age_up_to: 13, verified: false },
    { id: "rule-gaia", municipality: "Vila Nova de Gaia", amount_per_night: 3, max_nights: 7, exempt_age_up_to: 13, verified: false },
    { id: "rule-lisboa", municipality: "Lisboa", amount_per_night: 4, max_nights: 7, exempt_age_up_to: 13, verified: false },
  ];
  const properties = [
    { id: "prop-ribeira", owner_id: "demo", name: "Apartamento Ribeira", rnal: "000000/AL", address: "Porto", municipality: "Porto", tax_rule_id: "rule-porto", max_guests: 2, created_at: now() },
    { id: "prop-rio", owner_id: "demo", name: "Casa do Rio", rnal: "000001/AL", address: "Vila Nova de Gaia", municipality: "Vila Nova de Gaia", tax_rule_id: "rule-gaia", max_guests: 4, created_at: now() },
  ];
  const ical_feeds = [
    { id: "feed-1", property_id: "prop-ribeira", source: "airbnb", url: "https://www.airbnb.pt/calendar/ical/demo.ics", last_synced_at: now(), last_error: null, created_at: now() },
  ];
  const booking = (id: string, property_id: string, source: string, inOff: number, outOff: number, num: number | null, done: boolean, guest_name: string | null = null) => ({
    id, property_id, feed_id: null, source, external_uid: null, guest_name,
    check_in: day(inOff), check_out: day(outOff), num_guests: num, status: "confirmed",
    checkin_token: hex(36), checkin_completed_at: done ? now() : null, created_at: now(),
  });
  const bookings = [
    booking("bk-1", "prop-ribeira", "airbnb", 0, 3, 2, false),
    booking("bk-2", "prop-rio", "airbnb", 2, 6, 3, true),
    booking("bk-3", "prop-ribeira", "booking", 5, 7, 2, true),
    booking("bk-4", "prop-rio", "airbnb", 12, 18, 4, false),
    booking("bk-5", "prop-ribeira", "manual", -6, -3, 2, true, "Anna Schmidt"),
  ];
  const guest = (id: string, booking_id: string, full_name: string, nat: string, birth: string) => ({
    id, booking_id, full_name, nationality: nat, birth_date: birth, document_type: nat === "PT" ? "id_card" : "passport",
    document_number: hex(9).toUpperCase(), document_country: nat, residence_country: nat, tax_exempt: false, consent_at: now(), created_at: now(),
  });
  const guests = [
    guest("g-1", "bk-2", "Claire Martin", "FR", "1988-04-12"),
    guest("g-2", "bk-2", "Paul Martin", "FR", "1986-09-30"),
    guest("g-3", "bk-2", "Léa Martin", "FR", "2015-06-01"),
    guest("g-4", "bk-3", "João Ferreira", "PT", "1991-02-20"),
    guest("g-5", "bk-3", "Inês Ferreira", "PT", "1993-11-08"),
    guest("g-6", "bk-5", "Anna Schmidt", "DE", "1979-07-14"),
    guest("g-7", "bk-5", "Jonas Schmidt", "DE", "1980-01-22"),
  ];
  const bulletin = (id: string, guest_id: string, status: string) => ({
    id, guest_id, status, exported_at: null, sent_at: status === "sent" ? now() : null, error: null, created_at: now(),
  });
  const siba_bulletins = [
    bulletin("sb-1", "g-1", "pending"),
    bulletin("sb-2", "g-2", "pending"),
    bulletin("sb-3", "g-3", "pending"),
    bulletin("sb-6", "g-6", "sent"),
    bulletin("sb-7", "g-7", "sent"),
  ];
  return { tourist_tax_rules: rules, properties, ical_feeds, bookings, guests, siba_bulletins } as unknown as DemoDb;
}

const g = globalThis as unknown as { __alFacilDemo?: DemoDb };
export function demoDb(): DemoDb {
  g.__alFacilDemo ??= seed();
  return g.__alFacilDemo;
}

/** Valores por defeito ao inserir, como na base de dados real. */
export function withDefaults(table: string, row: Record<string, unknown>): Row {
  const base = { id: crypto.randomUUID(), created_at: now() };
  const defaults: Record<string, Record<string, unknown>> = {
    properties: { owner_id: "demo", rnal: null, address: null, tax_rule_id: null, max_guests: 2 },
    ical_feeds: { last_synced_at: null, last_error: null },
    bookings: { feed_id: null, source: "manual", external_uid: null, guest_name: null, num_guests: null, status: "confirmed", checkin_token: hex(36), checkin_completed_at: null },
    guests: { tax_exempt: false },
    siba_bulletins: { status: "pending", exported_at: null, sent_at: null, error: null },
  };
  return { ...base, ...(defaults[table] ?? {}), ...row } as Row;
}
