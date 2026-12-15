import { notFound } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { CheckinForm } from "./CheckinForm";

export const dynamic = "force-dynamic";
export const metadata = { title: "Online check-in", robots: { index: false } };

export default async function CheckinPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (!/^[a-f0-9]{36}$/.test(token)) notFound();

  const supabase = createAdminClient();
  const { data } = await supabase
    .from("bookings")
    .select("check_in, check_out, num_guests, status, checkin_completed_at, property:properties(name, municipality, max_guests)")
    .eq("checkin_token", token)
    .single();
  if (!data || data.status !== "confirmed") notFound();
  const property = (Array.isArray(data.property) ? data.property[0] : data.property) as {
    name: string;
    municipality: string;
    max_guests: number;
  };

  return (
    <CheckinForm
      token={token}
      propertyName={property.name}
      municipality={property.municipality}
      checkIn={data.check_in}
      checkOut={data.check_out}
      initialGuests={Math.min(data.num_guests ?? 1, property.max_guests)}
      maxGuests={property.max_guests}
      alreadyDone={Boolean(data.checkin_completed_at)}
    />
  );
}
