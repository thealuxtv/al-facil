import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { toCsv, type SibaRow } from "@/lib/siba";
import type { Guest } from "@/lib/types";

export const dynamic = "force-dynamic";

/** CSV com os boletins por enviar do utilizador autenticado; marca-os como exportados. */
export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const { data, error } = await supabase
    .from("siba_bulletins")
    .select("id, status, guest:guests(*, booking:bookings(check_in, check_out, property:properties(name, rnal)))")
    .in("status", ["pending", "exported", "error"]);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  type R = { id: string; guest: Guest & { booking: { check_in: string; check_out: string; property: { name: string; rnal: string | null } } } };
  const rows = (data ?? []) as unknown as R[];
  const csvRows: SibaRow[] = rows.map((r) => ({ property: r.guest.booking.property, booking: r.guest.booking, guest: r.guest }));

  if (rows.length) {
    await supabase
      .from("siba_bulletins")
      .update({ status: "exported", exported_at: new Date().toISOString() })
      .in("id", rows.map((r) => r.id))
      .eq("status", "pending");
  }

  const date = new Date().toISOString().slice(0, 10);
  return new NextResponse(toCsv(csvRows), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="boletins-siba-${date}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
