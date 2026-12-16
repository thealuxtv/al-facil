import { headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { BOOKING_SELECT, bookingTax, checkinState, normalize, sibaState } from "@/lib/queries";
import { countryName, needsSiba } from "@/lib/countries";
import { formatEuro, nightsBetween, shortDate } from "@/lib/dates";
import { Chip, Empty, PageHeader } from "@/components/ui";
import { CopyLink } from "@/components/CopyLink";
import { MessageCopy } from "@/components/MessageCopy";
import { DEFAULT_TEMPLATES, formatDatePt, langFor, renderTemplate } from "@/lib/messages";
import { markSibaSent, setBookingStatus } from "../actions";
import { BookingEditForm } from "../BookingEditForm";

export const dynamic = "force-dynamic";

const SIBA_LABEL = { pending: "Por enviar", exported: "Exportado", sent: "Enviado", error: "Erro" } as const;
const SIBA_TONE = { pending: "amber", exported: "blue", sent: "green", error: "red" } as const;

async function siteUrl() {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL;
  const h = await headers();
  return `${h.get("x-forwarded-proto") ?? "https"}://${h.get("host")}`;
}

export default async function ReservaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data } = await supabase.from("bookings").select(BOOKING_SELECT).eq("id", id).single();
  if (!data) notFound();
  const b = normalize(data);
  const [{ data: cleaning }, { data: tpl }, { data: guide }, { data: times }] = await Promise.all([
    supabase.from("cleanings").select("date, status").eq("booking_id", b.id).maybeSingle(),
    supabase.from("message_templates").select("body_pt, body_en").eq("kind", "confirmacao").maybeSingle(),
    supabase.from("guides").select("public_token, published").eq("property_id", b.property_id).maybeSingle(),
    supabase.from("properties").select("checkin_time, checkout_time").eq("id", b.property_id).single(),
  ]);

  const ci = checkinState(b);
  const si = sibaState(b);
  const tax = bookingTax(b);
  const nights = nightsBetween(b.check_in, b.check_out);
  const base = await siteUrl();
  const link = `${base}/c/${b.checkin_token}`;
  const msgVars = (lang: "pt" | "en") => ({
    nome: (b.guests[0]?.full_name ?? b.guest_name ?? "").split(" ")[0] || (lang === "pt" ? "olá" : "there"),
    casa: b.property.name,
    entrada: formatDatePt(b.check_in, lang),
    saida: formatDatePt(b.check_out, lang),
    hora_entrada: (times?.checkin_time ?? "15:00").slice(0, 5),
    hora_saida: (times?.checkout_time ?? "11:00").slice(0, 5),
    link_checkin: link,
    link_guia: guide?.published ? `${base}/g/${guide.public_token}` : "",
  });
  const confirmPt = renderTemplate(tpl?.body_pt ?? DEFAULT_TEMPLATES.confirmacao.pt, msgVars("pt"));
  const confirmEn = renderTemplate(tpl?.body_en ?? DEFAULT_TEMPLATES.confirmacao.en, msgVars("en"));
  const leadEmail = b.guests.find((g) => g.email);
  const pendingForeign = b.guests.filter((g) => needsSiba(g.nationality) && g.siba && g.siba.status !== "sent");

  return (
    <>
      <div className="flex flex-col gap-2">
        <Link href="/painel" className="text-[13px] font-semibold text-brand hover:underline">← Voltar ao painel</Link>
        <PageHeader
          title={b.guests[0]?.full_name ?? b.guest_name ?? "Reserva"}
          actions={b.status === "cancelled" ? <Chip tone="gray">Cancelada</Chip> : <Chip tone={ci.tone}>Check-in: {ci.label}</Chip>}
        />
        <p className="text-sm text-muted">
          {b.property.name} · {shortDate(b.check_in)} a {shortDate(b.check_out)} ({nights} {nights === 1 ? "noite" : "noites"}) ·{" "}
          {b.num_guests ?? "?"} hóspedes · origem: {b.source}
        </p>
      </div>

      <section aria-label="Estado da reserva" className="card p-5">
        <ol className="grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-4">
          {[
            { label: "Reserva", detail: b.source === "manual" ? "Criada à mão" : `Importada (${b.source})`, tone: "green" },
            {
              label: "Dados dos hóspedes",
              detail: b.checkin_completed_at ? `${b.guests.length} preenchidos` : `0 de ${b.num_guests ?? "?"} preenchidos`,
              tone: b.checkin_completed_at ? "green" : ci.tone === "amber" ? "amber" : "gray",
            },
            { label: "Boletins SIBA", detail: si.label, tone: si.tone === "green" ? "green" : si.tone === "amber" || si.tone === "red" ? "amber" : "gray" },
            {
              label: "Taxa turística",
              detail: tax ? `${tax.estimated ? "Estimada" : "Calculada"}: ${formatEuro(tax.totalCents)}` : "Sem taxa",
              tone: tax && !tax.estimated ? "green" : tax ? "amber" : "gray",
            },
            {
              label: "Limpeza",
              detail: cleaning ? `${cleaning.status === "done" ? "Feita" : "Agendada"} · ${shortDate(cleaning.date)}` : "Criada no dia da saída",
              tone: cleaning?.status === "done" ? "green" : cleaning ? "blue" : "gray",
            },
          ].map((st) => (
            <li key={st.label} className="flex flex-col gap-2">
              <div className={`h-1 rounded ${st.tone === "green" ? "bg-[#1f8a55]" : st.tone === "amber" ? "bg-[#d99a2b]" : st.tone === "blue" ? "bg-[#4a78c2]" : "bg-[#d5dbe6]"}`} />
              <span className="text-[13px] font-semibold">{st.label}</span>
              <span className={`text-xs ${st.tone === "amber" ? "text-[#7a4a06]" : "text-muted"}`}>{st.detail}</span>
            </li>
          ))}
        </ol>
      </section>

      <div className="flex flex-wrap items-start gap-6">
        <section className="card min-w-0 flex-[999_1_520px] overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
            <h2 className="text-[17px] font-semibold">Hóspedes</h2>
            <Chip tone={si.tone}>SIBA: {si.label}</Chip>
          </div>
          {b.guests.length === 0 ? (
            <Empty>O hóspede ainda não preencheu o check-in online.</Empty>
          ) : (
            <div className="overflow-x-auto border-t border-[#eef1f6]">
              <table className="w-full min-w-[560px] text-sm">
                <thead className="bg-[#f8fafc] text-left text-xs text-muted">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Nome</th>
                    <th className="px-5 py-3 font-semibold">Nacionalidade</th>
                    <th className="px-5 py-3 font-semibold">Documento</th>
                    <th className="px-5 py-3 font-semibold">Boletim SIBA</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#eef1f6]">
                  {b.guests.map((g) => (
                    <tr key={g.id}>
                      <td className="px-5 py-3 font-medium">{g.full_name}</td>
                      <td className="px-5 py-3">{countryName(g.nationality)}</td>
                      <td className="px-5 py-3 text-muted">•••{g.document_number.slice(-3)}</td>
                      <td className="px-5 py-3">
                        {g.siba ? (
                          <Chip tone={SIBA_TONE[g.siba.status]}>{SIBA_LABEL[g.siba.status]}</Chip>
                        ) : (
                          <Chip tone="gray">Livro de Hóspedes</Chip>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {pendingForeign.length > 0 && (
            <form action={markSibaSent} className="flex flex-wrap items-center justify-between gap-3 border-t border-[#eef1f6] px-5 py-4">
              <p className="text-[13px] text-muted">Depois de comunicares no portal SIBA, marca os boletins como enviados.</p>
              <input type="hidden" name="booking_id" value={b.id} />
              {pendingForeign.map((g) => <input key={g.id} type="hidden" name="guest_id" value={g.id} />)}
              <button type="submit" className="btn-secondary">Marcar como enviados</button>
            </form>
          )}
        </section>

        <aside className="flex min-w-0 flex-[1_1_300px] flex-col gap-4">
          {!b.checkin_completed_at ? (
            <section className="card flex flex-col gap-3 p-5">
              <h2 className="text-[17px] font-semibold">Mensagem para o hóspede</h2>
              <p className="text-[13px] text-muted">Copia e envia pela conversa do Airbnb ou do Booking. Já inclui o link de check-in.</p>
              <MessageCopy pt={confirmPt} en={confirmEn} initial={b.source === "manual" ? "pt" : "en"} />
            </section>
          ) : (
            <section className="card flex flex-col gap-3 p-5">
              <h2 className="text-[17px] font-semibold">Link de check-in</h2>
              <CopyLink url={link} />
              <p className="text-[13px] text-muted">
                {leadEmail?.email
                  ? `As mensagens automáticas vão para ${leadEmail.email} (${langFor(b.guests[0]?.nationality) === "pt" ? "português" : "inglês"}).`
                  : "O hóspede não deixou email: as mensagens automáticas não são enviadas."}
              </p>
            </section>
          )}

          <section className="card flex flex-col gap-2 p-5 text-sm">
            <h2 className="text-[17px] font-semibold">Taxa turística</h2>
            {tax && b.property.tax_rule ? (
              <>
                <div className="flex justify-between"><span className="text-muted">Município</span><span>{b.property.tax_rule.municipality}</span></div>
                <div className="flex justify-between gap-4">
                  <span className="text-muted">Cálculo</span>
                  <span className="text-right">{tax.taxableGuests} × {tax.taxableNights} noites × {Number(b.property.tax_rule.amount_per_night).toFixed(2)} €</span>
                </div>
                {tax.exemptGuests > 0 && <div className="flex justify-between"><span className="text-muted">Isentos</span><span>{tax.exemptGuests}</span></div>}
                <div className="my-1 h-px bg-[#eef1f6]" />
                <div className="flex justify-between text-[15px] font-bold"><span>Total</span><span>{formatEuro(tax.totalCents)}</span></div>
                {tax.estimated && <p className="text-xs text-muted">Valor estimado até todos os hóspedes preencherem o check-in.</p>}
              </>
            ) : (
              <p className="text-muted">Esta casa não tem taxa turística configurada.</p>
            )}
          </section>

          <section className="card flex flex-col gap-3 p-5 text-sm">
            <h2 className="text-[17px] font-semibold">Reserva</h2>
            <BookingEditForm
              bookingId={b.id}
              manual={b.source === "manual"}
              guestName={b.guest_name}
              numGuests={b.num_guests}
              checkIn={b.check_in}
              checkOut={b.check_out}
              totalAmount={b.total_amount}
              platformFee={b.platform_fee}
            />
            <form action={setBookingStatus}>
              <input type="hidden" name="booking_id" value={b.id} />
              <input type="hidden" name="status" value={b.status === "cancelled" ? "confirmed" : "cancelled"} />
              <button type="submit" className="text-[13px] font-semibold text-red-700 hover:underline">
                {b.status === "cancelled" ? "Reativar reserva" : "Cancelar reserva"}
              </button>
            </form>
          </section>
        </aside>
      </div>
    </>
  );
}
