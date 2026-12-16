-- AL Fácil — limpezas, valores das reservas e despesas (relatórios)
-- Executar no SQL Editor do Supabase depois do 0001 e do 0002.

-- Definições de cada casa
alter table public.properties
  add column if not exists checkin_time time not null default '15:00',
  add column if not exists checkout_time time not null default '11:00',
  add column if not exists cleaning_price numeric(8,2) not null default 0 check (cleaning_price >= 0),
  add column if not exists cleaning_checklist text not null default E'Mudar a roupa de cama\nToalhas lavadas\nRepor café, papel e sabonete\nVerificar estragos e fotografar\nDeixar a chave na caixa';

-- Valores de cada reserva (o iCal não os traz: o proprietário preenche)
alter table public.bookings
  add column if not exists total_amount numeric(10,2) check (total_amount is null or total_amount >= 0),
  add column if not exists platform_fee numeric(10,2) check (platform_fee is null or platform_fee >= 0);

-- Equipa de limpeza (acede por um link próprio, sem conta)
create table if not exists public.cleaners (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  name text not null,
  phone text,
  access_token text not null unique default encode(gen_random_bytes(18), 'hex'),
  created_at timestamptz not null default now()
);
create index if not exists cleaners_owner_idx on public.cleaners(owner_id);

alter table public.properties
  add column if not exists default_cleaner_id uuid references public.cleaners(id) on delete set null;

-- Limpezas: uma por reserva, no dia da saída
create table if not exists public.cleanings (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  booking_id uuid unique references public.bookings(id) on delete cascade,
  date date not null,
  cleaner_id uuid references public.cleaners(id) on delete set null,
  status text not null default 'scheduled' check (status in ('scheduled', 'done')),
  price numeric(8,2) not null default 0 check (price >= 0),
  done_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists cleanings_property_date_idx on public.cleanings(property_id, date);

-- Despesas (para os relatórios)
create table if not exists public.expenses (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  date date not null,
  category text not null check (category in ('manutencao', 'consumiveis', 'servicos', 'impostos', 'outros')),
  description text,
  amount numeric(10,2) not null check (amount >= 0),
  created_at timestamptz not null default now()
);
create index if not exists expenses_property_date_idx on public.expenses(property_id, date);

-- Segurança
alter table public.cleaners enable row level security;
alter table public.cleanings enable row level security;
alter table public.expenses enable row level security;

drop policy if exists "equipa do próprio" on public.cleaners;
create policy "equipa do próprio" on public.cleaners
  for all to authenticated
  using (owner_id = auth.uid()) with check (owner_id = auth.uid());

drop policy if exists "limpezas das minhas casas" on public.cleanings;
create policy "limpezas das minhas casas" on public.cleanings
  for all to authenticated
  using (exists (select 1 from public.properties p where p.id = property_id and p.owner_id = auth.uid()))
  with check (exists (select 1 from public.properties p where p.id = property_id and p.owner_id = auth.uid()));

drop policy if exists "despesas das minhas casas" on public.expenses;
create policy "despesas das minhas casas" on public.expenses
  for all to authenticated
  using (exists (select 1 from public.properties p where p.id = property_id and p.owner_id = auth.uid()))
  with check (exists (select 1 from public.properties p where p.id = property_id and p.owner_id = auth.uid()));

grant select, insert, update, delete on public.cleaners, public.cleanings, public.expenses to authenticated;
grant all on public.cleaners, public.cleanings, public.expenses to service_role;
