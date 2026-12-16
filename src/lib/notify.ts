import type { SupabaseClient } from "@supabase/supabase-js";
import { sendEmail } from "./email";
import { addDays, formatEuro } from "./dates";
import { calculateTouristTax } from "./tourist-tax";
import { needsSiba } from "./countries";
import {
  DEFAULT_TEMPLATES,
  SUBJECTS,
  dueKinds,
  formatDatePt,
  langFor,
  renderTemplate,
  type MessageKind,
  type MsgLang,
} from "./messages";

const SITE = () => (process.env.NEXT_PUBLIC_SITE_URL ?? "").replace(/\/$/, "");

type Settings = { notify_email: string | null; notify_checkin: boolean; daily_digest: boolean };

async function ownerSettings(admin: SupabaseClient, ownerId: string): Promise<Settings> {
  const { data } = await admin.from("owner_settings").select("notify_email, notify_checkin, daily_digest").eq("owner_id", ownerId).maybeSingle();
  return (data as Settings | null) ?? { notify_email: null, notify_checkin: true, daily_digest: true };
}

/** Email para avisos: o definido nas definições ou, se não houver, o da conta. */
async function ownerEmail(admin: SupabaseClient, ownerId: string, settings: Settings): Promise<string | null> {
  if (settings.notify_email) return settings.notify_email;
  try {
    const { data } = await admin.auth.admin.getUserById(ownerId);
    return data.user?.email ?? null;
  } catch {
    return null; // modo demonstração
  }
}

/** Envia e regista no histórico. Não volta a enviar o que já foi enviado com sucesso. */
export async function sendOnce(
  admin: SupabaseClient,
  m: { owner_id: string; booking_id: string | null; kind: string; recipient: string; subject: string; body: string; replyTo?: string | null },
) {
  // Numa reserva, cada mensagem só sai uma vez, seja por email ou pelo WhatsApp do anfitrião
  let q = admin.from("messages").select("id").eq("owner_id", m.owner_id).eq("kind", m.kind).eq("status", "sent");
  q = m.booking_id ? q.eq("booking_id", m.booking_id) : q.eq("recipient", m.recipient);
  const { data: already } = await q.limit(1);
  if (already?.length) return;
  const res = await sendEmail(m.recipient, m.subject, m.body, m.replyTo);
  await admin.from("messages").insert({
    owner_id: m.owner_id,
    booking_id: m.booking_id,
    kind: m.kind,
    recipient: m.recipient,
    subject: m.subject,
    status: res.status,
    error: res.error ?? null,
  });
}

/** Aviso ao proprietário quando um hóspede termina o check-in online. */
export async function notifyCheckin(admin: SupabaseClient, bookingId: string) {
  const { data: b } = await admin
    .from("bookings")
    .select("id, check_in, check_out, property:properties(owner_id, name), guests(nationality)")
    .eq("id", bookingId)
    .single();
  if (!b) return;
  const property = (Array.isArray(b.property) ? b.property[0] : b.property) as { owner_id: string; name: string };
  const settings = await ownerSettings(admin, property.owner_id);
  if (!settings.notify_checkin) return;
  const to = await ownerEmail(admin, property.owner_id, settings);
  if (!to) return;
  const guests = (b.guests ?? []) as { nationality: string }[];
  const foreign = guests.filter((g) => needsSiba(g.nationality)).length;
  const body = [
    `O check-in online da reserva na ${property.name} (${formatDatePt(b.check_in, "pt")} a ${formatDatePt(b.check_out, "pt")}) foi preenchido.`,
    "",
    `Hóspedes: ${guests.length}`,
    foreign ? `Boletins SIBA por enviar: ${foreign}` : "Sem boletins SIBA (hóspedes portugueses).",
    "",
    `Ver a reserva: ${SITE()}/reservas/${b.id}`,
  ].join("\n");
  await sendOnce(admin, { owner_id: property.owner_id, booking_id: b.id, kind: "aviso-checkin", recipient: to, subject: `Check-in recebido · ${property.name}`, body });
}

type DueBooking = {
  id: string;
  check_in: string;
  check_out: string;
  guest_name: string | null;
  checkin_token: string;
  property: { id: string; owner_id: string; name: string; checkin_time: string; checkout_time: string };
  guests: { full_name: string; nationality: string; email: string | null }[];
};

/** Mensagens automáticas aos hóspedes que tocam hoje (chegada, boas-vindas, saída, avaliação). */
async function guestMessages(admin: SupabaseClient, today: string) {
  const { data } = await admin
    .from("bookings")
    .select("id, check_in, check_out, guest_name, checkin_token, property:properties(id, owner_id, name, checkin_time, checkout_time), guests(full_name, nationality, email)")
    .eq("status", "confirmed")
    .gte("check_out", addDays(today, -1))
    .lte("check_in", addDays(today, 2));
  const bookings = (data ?? []) as unknown as DueBooking[];
  if (!bookings.length) return 0;

  const owners = [...new Set(bookings.map((b) => b.property.owner_id))];
  const propertyIds = [...new Set(bookings.map((b) => b.property.id))];
  const [{ data: templates }, { data: guides }] = await Promise.all([
    admin.from("message_templates").select("owner_id, kind, enabled, body_pt, body_en").in("owner_id", owners),
    admin.from("guides").select("property_id, public_token, published").in("property_id", propertyIds),
  ]);
  const tpl = new Map((templates ?? []).map((t) => [`${t.owner_id}|${t.kind}`, t]));
  const guideToken = new Map((guides ?? []).filter((g) => g.published).map((g) => [g.property_id, g.public_token as string]));

  let sent = 0;
  for (const b of bookings) {
    const lead = b.guests.find((g) => g.email);
    if (!lead?.email) continue;
    const lang: MsgLang = langFor(lead.nationality);
    for (const kind of dueKinds(today, b.check_in, b.check_out, addDays)) {
      const t = tpl.get(`${b.property.owner_id}|${kind}`);
      if (t && !t.enabled) continue;
      const body = (t ? (lang === "pt" ? t.body_pt : t.body_en) : DEFAULT_TEMPLATES[kind as MessageKind][lang]) as string;
      const token = guideToken.get(b.property.id);
      const vars = {
        nome: lead.full_name.split(" ")[0],
        casa: b.property.name,
        entrada: formatDatePt(b.check_in, lang),
        saida: formatDatePt(b.check_out, lang),
        hora_entrada: b.property.checkin_time.slice(0, 5),
        hora_saida: b.property.checkout_time.slice(0, 5),
        link_checkin: `${SITE()}/c/${b.checkin_token}`,
        link_guia: token ? `${SITE()}/g/${token}` : "",
      };
      const settings = await ownerSettings(admin, b.property.owner_id);
      await sendOnce(admin, {
        owner_id: b.property.owner_id,
        booking_id: b.id,
        kind,
        recipient: lead.email,
        subject: renderTemplate(SUBJECTS[kind][lang], vars),
        body: renderTemplate(body, vars).trim(),
        replyTo: await ownerEmail(admin, b.property.owner_id, settings),
      });
      sent += 1;
    }
  }
  return sent;
}

type DigestBooking = {
  id: string;
  check_in: string;
  check_out: string;
  num_guests: number | null;
  checkin_completed_at: string | null;
  property: { owner_id: string; name: string; tax_rule: { amount_per_night: number; max_nights: number | null; exempt_age_up_to: number | null } | null };
  guests: { birth_date: string; tax_exempt: boolean; nationality: string; siba: { status: string } | { status: string }[] | null }[];
};

/** Resumo diário por email a cada proprietário (só quando há alguma coisa a dizer). */
async function ownerDigests(admin: SupabaseClient, today: string) {
  const day = Number(today.slice(8, 10));
  const prevMonth = new Date(Date.UTC(Number(today.slice(0, 4)), Number(today.slice(5, 7)) - 2, 1)).toISOString().slice(0, 7);
  const from = day <= 3 ? `${prevMonth}-01` : addDays(today, -1);

  const { data } = await admin
    .from("bookings")
    .select("id, check_in, check_out, num_guests, checkin_completed_at, property:properties(owner_id, name, tax_rule:tourist_tax_rules(amount_per_night, max_nights, exempt_age_up_to)), guests(birth_date, tax_exempt, nationality, siba:siba_bulletins(status))")
    .eq("status", "confirmed")
    .gte("check_out", from)
    .lte("check_in", addDays(today, 2));
  const bookings = (data ?? []) as unknown as DigestBooking[];
  const { data: cleaningRows } = await admin.from("cleanings").select("cleaner_id, property:properties(owner_id, name)").eq("date", today);
  const cleanings = (cleaningRows ?? []) as unknown as { cleaner_id: string | null; property: { owner_id: string; name: string } }[];

  const owners = new Set([...bookings.map((b) => b.property.owner_id), ...cleanings.map((c) => c.property.owner_id)]);
  let sent = 0;
  for (const ownerId of owners) {
    const settings = await ownerSettings(admin, ownerId);
    if (!settings.daily_digest) continue;
    const to = await ownerEmail(admin, ownerId, settings);
    if (!to) continue;

    const mine = bookings.filter((b) => b.property.owner_id === ownerId);
    const arrivals = mine.filter((b) => b.check_in === today);
    const departures = mine.filter((b) => b.check_out === today);
    const soonNoCheckin = mine.filter((b) => b.check_in >= today && b.check_in <= addDays(today, 2) && !b.checkin_completed_at);
    const sibaPending = mine.flatMap((b) => b.guests).filter((g) => {
      const s = Array.isArray(g.siba) ? g.siba[0] : g.siba;
      return needsSiba(g.nationality) && s && s.status !== "sent";
    }).length;
    const myCleanings = cleanings.filter((c) => c.property.owner_id === ownerId);

    const lines: string[] = [];
    if (arrivals.length) lines.push(`Entradas hoje: ${arrivals.map((b) => `${b.property.name}${b.checkin_completed_at ? "" : " (sem check-in)"}`).join(", ")}`);
    if (departures.length) lines.push(`Saídas hoje: ${departures.map((b) => b.property.name).join(", ")}`);
    if (myCleanings.length) {
      const unassigned = myCleanings.filter((c) => !c.cleaner_id).length;
      lines.push(`Limpezas hoje: ${myCleanings.length}${unassigned ? ` (${unassigned} por atribuir)` : ""}`);
    }
    if (soonNoCheckin.length) lines.push(`Chegadas nos próximos 2 dias ainda sem check-in: ${soonNoCheckin.length}`);
    if (sibaPending) lines.push(`Boletins SIBA por enviar: ${sibaPending}`);
    if (day <= 3) {
      const cents = mine
        .filter((b) => b.check_in.startsWith(prevMonth) && b.property.tax_rule)
        .reduce((s, b) => s + calculateTouristTax({ ...b.property.tax_rule!, amount_per_night: Number(b.property.tax_rule!.amount_per_night) }, b, b.guests).totalCents, 0);
      if (cents) lines.push(`Taxa turística de ${prevMonth} a declarar: ${formatEuro(cents)}`);
    }
    if (!lines.length) continue;

    const body = ["Bom dia! O resumo de hoje:", "", ...lines.map((l) => `• ${l}`), "", `Abrir o painel: ${SITE()}/painel`].join("\n");
    await sendOnce(admin, { owner_id: ownerId, booking_id: null, kind: `resumo-${today}`, recipient: to, subject: `Resumo do dia · ${today}`, body });
    sent += 1;
  }
  return sent;
}

/** Corre todos os envios do dia (chamado pela tarefa diária). */
export async function runDailyMessages(admin: SupabaseClient, today: string) {
  const guest = await guestMessages(admin, today);
  const digests = await ownerDigests(admin, today);
  return { guestMessages: guest, digests };
}
