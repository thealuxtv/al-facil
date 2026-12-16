-- AL Fácil — avisos ao proprietário e mensagens automáticas aos hóspedes
-- Executar no SQL Editor do Supabase depois do 0004.

-- Email do hóspede principal (opcional, pedido no check-in online)
alter table public.guests add column if not exists email text;

-- Preferências de avisos do proprietário
create table if not exists public.owner_settings (
  owner_id uuid primary key references auth.users(id) on delete cascade default auth.uid(),
  notify_email text,
  notify_checkin boolean not null default true,
  daily_digest boolean not null default true,
  updated_at timestamptz not null default now()
);

-- Modelos de mensagens aos hóspedes (sem linha = usa o texto por defeito)
create table if not exists public.message_templates (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  kind text not null check (kind in ('confirmacao', 'chegada', 'boasvindas', 'saida', 'avaliacao')),
  enabled boolean not null default true,
  body_pt text not null,
  body_en text not null,
  updated_at timestamptz not null default now(),
  unique (owner_id, kind)
);

-- Histórico de mensagens enviadas (e proteção contra envios repetidos)
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  booking_id uuid references public.bookings(id) on delete cascade,
  kind text not null,
  recipient text not null,
  subject text not null,
  status text not null check (status in ('sent', 'skipped', 'error')),
  error text,
  created_at timestamptz not null default now()
);
create index if not exists messages_owner_created_idx on public.messages(owner_id, created_at desc);
create index if not exists messages_dedupe_idx on public.messages(owner_id, booking_id, kind, recipient);

alter table public.owner_settings enable row level security;
alter table public.message_templates enable row level security;
alter table public.messages enable row level security;

drop policy if exists "preferências do próprio" on public.owner_settings;
create policy "preferências do próprio" on public.owner_settings
  for all to authenticated using (owner_id = auth.uid()) with check (owner_id = auth.uid());

drop policy if exists "modelos do próprio" on public.message_templates;
create policy "modelos do próprio" on public.message_templates
  for all to authenticated using (owner_id = auth.uid()) with check (owner_id = auth.uid());

-- O histórico só é escrito pelo servidor (service role); o proprietário só lê.
drop policy if exists "histórico do próprio" on public.messages;
create policy "histórico do próprio" on public.messages
  for select to authenticated using (owner_id = auth.uid());

grant select, insert, update, delete on public.owner_settings, public.message_templates to authenticated;
grant select on public.messages to authenticated;
grant all on public.owner_settings, public.message_templates, public.messages to service_role;
