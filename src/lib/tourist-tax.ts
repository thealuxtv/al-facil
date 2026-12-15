import { ageOn, nightsBetween } from "./dates";

export type TaxRuleInput = {
  amount_per_night: number;
  max_nights: number | null;
  exempt_age_up_to: number | null;
};

export type TaxGuestInput = { birth_date: string; tax_exempt?: boolean };

export type TaxResult = {
  nights: number;
  taxableNights: number;
  taxableGuests: number;
  exemptGuests: number;
  totalCents: number;
  /** true quando faltam dados de hóspedes e o valor assume que os em falta pagam. */
  estimated: boolean;
};

/**
 * Calcula a taxa turística de uma reserva.
 * - Cada hóspede paga por noite até ao máximo de noites seguidas da regra.
 * - Isentos: idade <= exempt_age_up_to no dia da entrada, ou marcados como isentos.
 * - Hóspedes ainda sem dados (num_guests > guests.length) contam como pagantes.
 */
export function calculateTouristTax(
  rule: TaxRuleInput,
  booking: { check_in: string; check_out: string; num_guests: number | null },
  guests: TaxGuestInput[],
): TaxResult {
  const nights = nightsBetween(booking.check_in, booking.check_out);
  const taxableNights = rule.max_nights ? Math.min(nights, rule.max_nights) : nights;

  let exemptGuests = 0;
  for (const g of guests) {
    const tooYoung =
      rule.exempt_age_up_to !== null && ageOn(g.birth_date, booking.check_in) <= rule.exempt_age_up_to;
    if (g.tax_exempt || tooYoung) exemptGuests += 1;
  }

  const declared = booking.num_guests ?? guests.length;
  const totalGuests = Math.max(declared, guests.length);
  const missing = totalGuests - guests.length;
  const taxableGuests = totalGuests - exemptGuests;

  const rateCents = Math.round(rule.amount_per_night * 100);
  return {
    nights,
    taxableNights,
    taxableGuests,
    exemptGuests,
    totalCents: taxableGuests * taxableNights * rateCents,
    estimated: missing > 0 || totalGuests === 0,
  };
}
