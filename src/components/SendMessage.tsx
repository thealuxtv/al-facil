"use client";

import { useState, useTransition } from "react";
import { MessageCircle } from "lucide-react";
import { logGuestMessage } from "@/app/(app)/reservas/actions";
import { waLink } from "@/lib/whatsapp";

/**
 * Envio com um clique: abre o WhatsApp do anfitrião na conversa com o hóspede, com a
 * mensagem escrita, e regista o envio. Sem telemóvel, copia o texto para a plataforma.
 */
export function SendMessage({ bookingId, kind, phone, text, size = "md" }: {
  bookingId: string;
  kind: string;
  phone: string | null;
  text: string;
  size?: "sm" | "md";
}) {
  const [done, setDone] = useState<null | "whatsapp" | "copied">(null);
  const [, start] = useTransition();
  const h = size === "sm" ? "h-9 px-3 text-[13px]" : "h-10 px-4 text-sm";

  if (phone) {
    return (
      <a href={waLink(phone, text)} target="_blank" rel="noopener"
        onClick={() => { setDone("whatsapp"); start(() => logGuestMessage({ bookingId, kind, channel: "whatsapp" })); }}
        className={`inline-flex items-center justify-center gap-2 rounded-lg bg-[#1f8a55] font-medium text-white transition-colors hover:bg-[#17703f] ${h}`}>
        <MessageCircle size={16} aria-hidden="true" />
        {done ? "Aberto no WhatsApp" : "Enviar no WhatsApp"}
      </a>
    );
  }
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button type="button" className={`btn-secondary ${h}`} onClick={async () => {
        await navigator.clipboard.writeText(text);
        setDone("copied");
      }}>
        {done === "copied" ? "Copiado" : "Copiar mensagem"}
      </button>
      {done === "copied" && (
        <button type="button" className="text-[13px] font-medium text-brand hover:underline"
          onClick={() => start(() => logGuestMessage({ bookingId, kind, channel: "manual" }))}>
          Marcar como enviada
        </button>
      )}
    </div>
  );
}
