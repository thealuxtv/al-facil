-- AL Fácil — guia do hóspede (gerado com IA a partir das notas do proprietário)
-- Executar no SQL Editor do Supabase depois do 0003.

create table if not exists public.guides (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null unique references public.properties(id) on delete cascade,
  notes text not null default '',
  content jsonb,                 -- { "pt": { "title", "sections": [{ "title", "body" }] }, "en": …, "fr": …, "es": … }
  generated_by text check (generated_by in ('ai', 'simple')),
  published boolean not null default false,
  public_token text not null unique default encode(gen_random_bytes(12), 'hex'),
  updated_at timestamptz not null default now()
);

alter table public.guides enable row level security;

drop policy if exists "guias das minhas casas" on public.guides;
create policy "guias das minhas casas" on public.guides
  for all to authenticated
  using (exists (select 1 from public.properties p where p.id = property_id and p.owner_id = auth.uid()))
  with check (exists (select 1 from public.properties p where p.id = property_id and p.owner_id = auth.uid()));

grant select, insert, update, delete on public.guides to authenticated;
grant all on public.guides to service_role;
