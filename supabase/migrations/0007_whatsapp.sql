-- AL Fácil — mensagens aos hóspedes por WhatsApp (envio com um clique)
-- Executar no SQL Editor do Supabase depois do 0006.

-- Telemóvel do hóspede principal: vem do check-in online ou é colado pelo anfitrião
alter table public.bookings add column if not exists guest_phone text;

-- Canal de cada mensagem do histórico
alter table public.messages add column if not exists channel text not null default 'email';
alter table public.messages drop constraint if exists messages_channel_check;
alter table public.messages add constraint messages_channel_check check (channel in ('email', 'whatsapp', 'manual'));

-- O anfitrião regista no histórico as mensagens que envia pelo WhatsApp dele
drop policy if exists "registar envio próprio" on public.messages;
create policy "registar envio próprio" on public.messages
  for insert to authenticated with check (owner_id = auth.uid() and channel in ('whatsapp', 'manual'));
grant insert on public.messages to authenticated;

create index if not exists messages_booking_kind_idx on public.messages(booking_id, kind);
