"use client";

import { useActionState, useEffect, useState } from "react";
import { setGuestPhone } from "@/app/(app)/reservas/actions";
import { formatPhone } from "@/lib/whatsapp";

/** Telemóvel do hóspede principal: mostrado se existir, editável num clique. */
export function PhoneForm({ bookingId, phone }: { bookingId: string; phone: string | null }) {
  const [state, action, pending] = useActionState(setGuestPhone, {});
  const [editing, setEditing] = useState(!phone);
  useEffect(() => { if (state.ok) setEditing(false); }, [state]);
  if (phone && !editing) {
    return (
      <div className="flex items-center justify-between gap-3 rounded-lg bg-canvas px-3 py-2.5 text-sm">
        <span><span className="text-muted">WhatsApp do hóspede: </span>{formatPhone(phone)}</span>
        <button type="button" onClick={() => setEditing(true)} className="text-[13px] font-medium text-brand hover:underline">Alterar</button>
      </div>
    );
  }
  return (
    <form action={action} className="flex flex-col gap-1.5">
      <label htmlFor="guest_phone" className="label">Telemóvel do hóspede (WhatsApp)</label>
      <div className="flex gap-2">
        <input type="hidden" name="booking_id" value={bookingId} />
        <input id="guest_phone" name="guest_phone" type="tel" inputMode="tel" defaultValue={phone ? "+" + phone : ""}
          placeholder="+44 7700 900123" className="input" />
        <button type="submit" disabled={pending} className="btn-secondary shrink-0">Guardar</button>
      </div>
      <p className="text-xs text-muted">Copia-o da reserva na app do Airbnb ou do Booking. Também é pedido no check-in online.</p>
      {state.error && <p role="alert" className="text-[13px] text-[#b42318]">{state.error}</p>}
    </form>
  );
}
