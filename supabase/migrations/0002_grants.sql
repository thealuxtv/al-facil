-- AL Fácil — permissões de acesso às tabelas pela API do Supabase.
-- Em projetos novos, as tabelas criadas por SQL podem não ficar acessíveis à API.
-- A segurança continua a ser garantida pelas políticas RLS do 0001_init.sql:
-- cada utilizador só vê as linhas das suas casas.
-- Pode ser corrido mais do que uma vez sem problema.

grant usage on schema public to anon, authenticated, service_role;

grant select on public.tourist_tax_rules to authenticated;

grant select, insert, update, delete on
  public.properties,
  public.ical_feeds,
  public.bookings,
  public.guests,
  public.siba_bulletins
to authenticated;

grant all on all tables in schema public to service_role;
