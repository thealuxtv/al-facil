"use client";

import { deleteManualBooking, updateBooking } from "./actions";

export function BookingEditForm(p: {
  bookingId: string;
  manual: boolean;
  guestName: string | null;
  numGuests: number | null;
  checkIn: string;
  checkOut: string;
  totalAmount: number | null;
  platformFee: number | null;
}) {
  const f = "flex flex-col gap-1.5";
  return (
    <div className="flex flex-col gap-3">
      <form action={updateBooking} className="flex flex-col gap-3">
        <input type="hidden" name="booking_id" value={p.bookingId} />
        <div className={f}>
          <label htmlFor="guest_name" className="label">Nome da reserva</label>
          <input id="guest_name" name="guest_name" defaultValue={p.guestName ?? ""} className="input" />
        </div>
        {p.manual && (
          <div className="grid grid-cols-2 gap-2">
            <div className={f}><label htmlFor="check_in" className="label">Entrada</label>
              <input id="check_in" name="check_in" type="date" defaultValue={p.checkIn} className="input" /></div>
            <div className={f}><label htmlFor="check_out" className="label">Saída</label>
              <input id="check_out" name="check_out" type="date" defaultValue={p.checkOut} className="input" /></div>
          </div>
        )}
        <div className={f}>
          <label htmlFor="num_guests" className="label">N.º de hóspedes</label>
          <input id="num_guests" name="num_guests" type="number" min={1} max={50} defaultValue={p.numGuests ?? ""} className="input" />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div className={f}><label htmlFor="total_amount" className="label">Valor recebido (€)</label>
            <input id="total_amount" name="total_amount" inputMode="decimal" defaultValue={p.totalAmount ?? ""} placeholder="0,00" className="input" /></div>
          <div className={f}><label htmlFor="platform_fee" className="label">Comissão (€)</label>
            <input id="platform_fee" name="platform_fee" inputMode="decimal" defaultValue={p.platformFee ?? ""} placeholder="0,00" className="input" /></div>
        </div>
        <p className="text-xs text-muted">Os valores alimentam os relatórios de rentabilidade.</p>
        <div><button type="submit" className="btn-secondary">Guardar</button></div>
      </form>
      {p.manual && (
        <form action={deleteManualBooking} onSubmit={(e) => { if (!confirm("Apagar esta reserva e os dados dos hóspedes?")) e.preventDefault(); }}>
          <input type="hidden" name="booking_id" value={p.bookingId} />
          <button type="submit" className="text-[13px] font-semibold text-red-700 hover:underline">Apagar reserva</button>
        </form>
      )}
    </div>
  );
}
