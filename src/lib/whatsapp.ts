/**
 * Telemóveis e links do WhatsApp (wa.me). O link abre a conversa no WhatsApp do
 * anfitrião com a mensagem já escrita: falta só carregar em enviar.
 */

/** Devolve só dígitos com indicativo (ex.: "351912345678"), ou null se não parecer um número. */
export function normalizePhone(input: string | null | undefined): string | null {
  if (!input) return null;
  let s = input.trim().replace(/[\s\-().]/g, "");
  if (s.startsWith("+")) s = s.slice(1);
  else if (s.startsWith("00")) s = s.slice(2);
  else if (/^9\d{8}$/.test(s)) s = "351" + s; // telemóvel português sem indicativo
  if (!/^\d{8,15}$/.test(s)) return null;
  return s;
}

/** Formato legível: +351 912 345 678 para Portugal, +<dígitos> para os restantes. */
export function formatPhone(digits: string): string {
  const m = digits.match(/^351(\d{3})(\d{3})(\d{3})$/);
  return m ? `+351 ${m[1]} ${m[2]} ${m[3]}` : `+${digits}`;
}

export function waLink(digits: string, text: string): string {
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

/** Língua provável pelo indicativo, quando ainda não há nacionalidade do check-in. */
export function langFromPhone(digits: string | null): "pt" | "en" | null {
  if (!digits) return null;
  return /^(351|55|244|258|238|245|239|670)/.test(digits) ? "pt" : "en";
}
