-- AL Fácil — esquema inicial do MVP
-- Executar no SQL Editor do Supabase (ou com `supabase db push`).

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Regras de taxa turística por município (leitura para todos os autenticados)
-- ---------------------------------------------------------------------------
create table public.tourist_tax_rules (
  id uuid primary key default gen_random_uuid(),
  municipality text not null unique,
  amount_per_night numeric(6,2) not null check (amount_per_night >= 0),
  max_nights int check (max_nights is null or max_nights > 0),
  -- hóspedes com idade <= a este valor ficam isentos (null = sem isenção por idade)
  exempt_age_up_to int,
  notes text,
  source_url text,
  verified boolean not null default false,
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Casas
-- ---------------------------------------------------------------------------
create table public.properties (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  name text not null,
  rnal text,
  address text,
  municipality text not null,
  tax_rule_id uuid references public.tourist_tax_rules(id),
  max_guests int not null default 2 check (max_guests > 0),
  created_at timestamptz not null default now()
);
create index on public.properties(owner_id);

-- ---------------------------------------------------------------------------
-- Calendários iCal (Airbnb, Booking, ...)
-- ---------------------------------------------------------------------------
create table public.ical_feeds (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  source text not null check (source in ('airbnb', 'booking', 'other')),
  url text not null,
  last_synced_at timestamptz,
  last_error text,
  created_at timestamptz not null default now()
);
create index on public.ical_feeds(property_id);

-- ---------------------------------------------------------------------------
-- Reservas
-- ---------------------------------------------------------------------------
create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  feed_id uuid references public.ical_feeds(id) on delete set null,
  source text not null default 'manual' check (source in ('airbnb', 'booking', 'other', 'manual')),
  external_uid text,
  guest_name text,
  check_in date not null,
  check_out date not null,
  num_guests int check (num_guests is null or num_guests > 0),
  status text not null default 'confirmed' check (status in ('confirmed', 'cancelled')),
  checkin_token text not null unique default encode(gen_random_bytes(18), 'hex'),
  checkin_completed_at timestamptz,
  created_at timestamptz not null default now(),
  check (check_out > check_in),
  unique (property_id, external_uid)
);
create index on public.bookings(property_id, check_in);

-- ---------------------------------------------------------------------------
-- Hóspedes (dados pessoais: acesso só do proprietário; guardar 1 ano)
-- ---------------------------------------------------------------------------
create table public.guests (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id) on delete cascade,
  full_name text not null,
  nationality char(2) not null,          -- ISO 3166-1 alfa-2
  birth_date date not null,
  document_type text not null check (document_type in ('passport', 'id_card', 'other')),
  document_number text not null,
  document_country char(2) not null,
  residence_country char(2) not null,
  tax_exempt boolean not null default false,
  consent_at timestamptz not null,
  created_at timestamptz not null default now()
);
create index on public.guests(booking_id);

-- ---------------------------------------------------------------------------
-- Boletins SIBA (só hóspedes estrangeiros)
-- ---------------------------------------------------------------------------
create table public.siba_bulletins (
  id uuid primary key default gen_random_uuid(),
  guest_id uuid not null unique references public.guests(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'exported', 'sent', 'error')),
  exported_at timestamptz,
  sent_at timestamptz,
  error text,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Segurança (Row Level Security)
-- ---------------------------------------------------------------------------
alter table public.tourist_tax_rules enable row level security;
alter table public.properties enable row level security;
alter table public.ical_feeds enable row level security;
alter table public.bookings enable row level security;
alter table public.guests enable row level security;
alter table public.siba_bulletins enable row level security;

create policy "regras visíveis a autenticados" on public.tourist_tax_rules
  for select to authenticated using (true);

create policy "casas do próprio" on public.properties
  for all to authenticated
  using (owner_id = auth.uid()) with check (owner_id = auth.uid());

create policy "calendários das minhas casas" on public.ical_feeds
  for all to authenticated
  using (exists (select 1 from public.properties p where p.id = property_id and p.owner_id = auth.uid()))
  with check (exists (select 1 from public.properties p where p.id = property_id and p.owner_id = auth.uid()));

create policy "reservas das minhas casas" on public.bookings
  for all to authenticated
  using (exists (select 1 from public.properties p where p.id = property_id and p.owner_id = auth.uid()))
  with check (exists (select 1 from public.properties p where p.id = property_id and p.owner_id = auth.uid()));

create policy "hóspedes das minhas reservas" on public.guests
  for all to authenticated
  using (exists (
    select 1 from public.bookings b join public.properties p on p.id = b.property_id
    where b.id = booking_id and p.owner_id = auth.uid()))
  with check (exists (
    select 1 from public.bookings b join public.properties p on p.id = b.property_id
    where b.id = booking_id and p.owner_id = auth.uid()));

create policy "boletins dos meus hóspedes" on public.siba_bulletins
  for all to authenticated
  using (exists (
    select 1 from public.guests g
    join public.bookings b on b.id = g.booking_id
    join public.properties p on p.id = b.property_id
    where g.id = guest_id and p.owner_id = auth.uid()))
  with check (exists (
    select 1 from public.guests g
    join public.bookings b on b.id = g.booking_id
    join public.properties p on p.id = b.property_id
    where g.id = guest_id and p.owner_id = auth.uid()));

-- ---------------------------------------------------------------------------
-- Dados iniciais: valores de EXEMPLO, a confirmar no regulamento de cada câmara
-- antes de usar em produção (verified = false até confirmares).
-- ---------------------------------------------------------------------------
insert into public.tourist_tax_rules (municipality, amount_per_night, max_nights, exempt_age_up_to, notes, source_url) values
  ('Porto', 3.00, 7, 13, 'Confirmar valor atual e isenções no regulamento municipal.', 'https://taxaturistica.cm-porto.pt'),
  ('Vila Nova de Gaia', 3.00, 7, 13, 'Fontes divergem sobre o valor: confirmar no regulamento municipal.', 'https://taxadecidade.cm-gaia.pt'),
  ('Lisboa', 4.00, 7, 13, 'Confirmar valor atual e isenções no regulamento municipal.', null);
