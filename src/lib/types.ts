export type TaxRule = {
  id: string;
  municipality: string;
  amount_per_night: number;
  max_nights: number | null;
  exempt_age_up_to: number | null;
  verified: boolean;
};

export type Property = {
  id: string;
  name: string;
  rnal: string | null;
  address: string | null;
  municipality: string;
  tax_rule_id: string | null;
  max_guests: number;
};

export type IcalFeed = {
  id: string;
  property_id: string;
  source: "airbnb" | "booking" | "other";
  url: string;
  last_synced_at: string | null;
  last_error: string | null;
};

export type Booking = {
  id: string;
  property_id: string;
  feed_id: string | null;
  source: "airbnb" | "booking" | "other" | "manual";
  external_uid: string | null;
  guest_name: string | null;
  check_in: string;
  check_out: string;
  num_guests: number | null;
  status: "confirmed" | "cancelled";
  checkin_token: string;
  checkin_completed_at: string | null;
};

export type Guest = {
  id: string;
  booking_id: string;
  full_name: string;
  nationality: string;
  birth_date: string;
  document_type: "passport" | "id_card" | "other";
  document_number: string;
  document_country: string;
  residence_country: string;
  tax_exempt: boolean;
};

export type SibaBulletin = {
  id: string;
  guest_id: string;
  status: "pending" | "exported" | "sent" | "error";
  exported_at: string | null;
  sent_at: string | null;
};
