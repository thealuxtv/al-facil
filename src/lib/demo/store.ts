/**
 * Dados fictícios do modo demonstração (sem Supabase).
 * Vivem em memória enquanto o servidor está ligado e voltam ao início quando reinicia.
 */

type Row = Record<string, unknown> & { id: string };
export type DemoDb = Record<string, Row[]>;

const now = () => new Date().toISOString();
const PROPERTY_DEFAULTS = {
  checkin_time: "15:00:00",
  checkout_time: "11:00:00",
  cleaning_price: 0,
  default_cleaner_id: null,
  cleaning_checklist: "Mudar a roupa de cama\nToalhas lavadas\nRepor café, papel e sabonete\nVerificar estragos e fotografar\nDeixar a chave na caixa",
};
const day = (offset: number) => new Date(Date.now() + offset * 86_400_000).toISOString().slice(0, 10);
const hex = (n: number) => Array.from({ length: n }, () => Math.floor(Math.random() * 16).toString(16)).join("");

function seed(): DemoDb {
  const rules = [
    { id: "rule-porto", municipality: "Porto", amount_per_night: 3, max_nights: 7, exempt_age_up_to: 12, verified: true },
    { id: "rule-gaia", municipality: "Vila Nova de Gaia", amount_per_night: 3, max_nights: 7, exempt_age_up_to: 15, verified: true },
    { id: "rule-lisboa", municipality: "Lisboa", amount_per_night: 4, max_nights: 7, exempt_age_up_to: 12, verified: true },
  ];
  const properties = [
    { id: "prop-ribeira", owner_id: "demo", name: "Apartamento Ribeira", rnal: "000000/AL", address: "Porto", municipality: "Porto", tax_rule_id: "rule-porto", max_guests: 2, created_at: now(), ...PROPERTY_DEFAULTS, cleaning_price: 35, default_cleaner_id: "cl-ana" },
    { id: "prop-rio", owner_id: "demo", name: "Casa do Rio", rnal: "000001/AL", address: "Vila Nova de Gaia", municipality: "Vila Nova de Gaia", tax_rule_id: "rule-gaia", max_guests: 4, created_at: now(), ...PROPERTY_DEFAULTS, cleaning_price: 45, default_cleaner_id: null },
  ];
  const ical_feeds = [
    { id: "feed-1", property_id: "prop-ribeira", source: "airbnb", url: "https://www.airbnb.pt/calendar/ical/demo.ics", last_synced_at: now(), last_error: null, created_at: now() },
  ];
  const booking = (id: string, property_id: string, source: string, inOff: number, outOff: number, num: number | null, done: boolean, guest_name: string | null = null, amount: number | null = null) => ({
    total_amount: amount, platform_fee: amount === null ? null : Math.round(amount * (source === "booking" ? 15 : 3)) / 100,
    id, property_id, feed_id: null, source, external_uid: null, guest_name, guest_phone: null as string | null,
    check_in: day(inOff), check_out: day(outOff), num_guests: num, status: "confirmed",
    checkin_token: hex(36), checkin_completed_at: done ? now() : null, created_at: now(),
  });
  const bookings = [
    booking("bk-1", "prop-ribeira", "airbnb", 0, 3, 2, false, null, 255),
    booking("bk-2", "prop-rio", "airbnb", 2, 6, 3, true, null, 480),
    booking("bk-3", "prop-ribeira", "booking", 5, 7, 2, true, null, 190),
    booking("bk-4", "prop-rio", "airbnb", 12, 18, 4, false),
    booking("bk-5", "prop-ribeira", "manual", -6, -3, 2, true, "Anna Schmidt", 240),
    booking("bk-6", "prop-ribeira", "airbnb", -40, -35, 2, true, null, 410),
    booking("bk-7", "prop-rio", "booking", -75, -68, 4, true, null, 820),
  ];
  bookings[0].guest_phone = "+44 7700 900123";
  bookings[1].guest_phone = "+33 6 12 34 56 78";
  bookings[2].guest_phone = "912 345 678";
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
  const cleaners = [
    { id: "cl-ana", owner_id: "demo", name: "Ana Costa", phone: "+351 912 000 000", access_token: hex(36), created_at: now() },
  ];
  const expenses = [
    { id: "ex-1", property_id: "prop-rio", date: day(-20), category: "manutencao", description: "Reparação do esquentador", amount: 120, created_at: now() },
    { id: "ex-2", property_id: "prop-ribeira", date: day(-10), category: "consumiveis", description: "Café, papel e detergentes", amount: 38.5, created_at: now() },
  ];
  const section = (title: string, body: string) => ({ title, body });
  const guides = [
    {
      id: "gd-1", property_id: "prop-ribeira", published: true, public_token: hex(24), generated_by: "ai", updated_at: now(),
      notes: "check-in 15h check-out 11h\ncodigo porta 4821, chave na caixa\nwifi Ribeira_Guest pass douro2026\nnao fumar, silencio depois das 22h",
      content: {
        pt: { title: "Bem-vindo ao Apartamento Ribeira", sections: [section("Chegada e saída", "Entrada a partir das 15:00 e saída até às 11:00. Código da porta: 4821. A chave está na caixa ao lado da entrada."), section("Wi-Fi", "Rede: Ribeira_Guest\nPalavra-passe: douro2026"), section("Regras da casa", "Proibido fumar. Silêncio a partir das 22:00."), section("Emergência", "Número europeu de emergência: 112.")] },
        en: { title: "Welcome to Apartamento Ribeira", sections: [section("Arrival and departure", "Check-in from 15:00, check-out by 11:00. Door code: 4821. The key is in the box next to the entrance."), section("Wi-Fi", "Network: Ribeira_Guest\nPassword: douro2026"), section("House rules", "No smoking. Quiet after 22:00."), section("Emergency", "European emergency number: 112.")] },
        fr: { title: "Bienvenue à l'Apartamento Ribeira", sections: [section("Arrivée et départ", "Arrivée à partir de 15h00, départ avant 11h00. Code de la porte : 4821. La clé est dans la boîte à côté de l'entrée."), section("Wi-Fi", "Réseau : Ribeira_Guest\nMot de passe : douro2026"), section("Règles de la maison", "Interdit de fumer. Silence après 22h00."), section("Urgence", "Numéro d'urgence européen : 112.")] },
        es: { title: "Bienvenido al Apartamento Ribeira", sections: [section("Llegada y salida", "Entrada a partir de las 15:00 y salida hasta las 11:00. Código de la puerta: 4821. La llave está en la caja junto a la entrada."), section("Wi-Fi", "Red: Ribeira_Guest\nContraseña: douro2026"), section("Normas de la casa", "Prohibido fumar. Silencio a partir de las 22:00."), section("Emergencia", "Número europeo de emergencia: 112.")] },
      },
    },
  ];
  return { tourist_tax_rules: rules, properties, ical_feeds, bookings, guests, siba_bulletins, cleaners, cleanings: [], expenses, guides, owner_settings: [], message_templates: [], messages: [] } as unknown as DemoDb;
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
    properties: { owner_id: "demo", rnal: null, address: null, tax_rule_id: null, max_guests: 2, ...PROPERTY_DEFAULTS },
    cleaners: { owner_id: "demo", phone: null, access_token: hex(36) },
    cleanings: { booking_id: null, cleaner_id: null, status: "scheduled", price: 0, done_at: null },
    expenses: { description: null },
    owner_settings: { owner_id: "demo", notify_email: null, notify_checkin: true, daily_digest: true },
    message_templates: { owner_id: "demo", enabled: true },
    messages: { error: null, channel: "email" },
    guides: { published: false, public_token: hex(24), content: null, generated_by: null },
    ical_feeds: { last_synced_at: null, last_error: null },
    bookings: { feed_id: null, source: "manual", external_uid: null, guest_name: null, guest_phone: null, num_guests: null, status: "confirmed", checkin_token: hex(36), checkin_completed_at: null, total_amount: null, platform_fee: null },
    guests: { tax_exempt: false },
    siba_bulletins: { status: "pending", exported_at: null, sent_at: null, error: null },
  };
  return { ...base, ...(defaults[table] ?? {}), ...row } as Row;
}
