-- Taxas turísticas confirmadas nas fontes oficiais em 16/12/2026.
-- exempt_age_up_to: hóspedes com idade <= este valor ficam isentos.

update public.tourist_tax_rules set
  amount_per_night = 3.00, max_nights = 7, exempt_age_up_to = 12, verified = true, updated_at = now(),
  notes = 'Desde 1/12/2024. Isentos até aos 12 anos, estadias por ato médico e peregrinos (1 noite). A Câmara estuda subir para 4 €, ainda sem aprovação.',
  source_url = 'https://atividadeseconomicas.cm-porto.pt/alojamento-local/taxa-municipal-turistica-do-porto'
where municipality = 'Porto';

update public.tourist_tax_rules set
  amount_per_night = 3.00, max_nights = 7, exempt_age_up_to = 15, verified = true, updated_at = now(),
  notes = 'Desde 21/08/2026, todo o ano. Paga a partir dos 16 anos. Grupos em viagem não turística (profissional, académica, desportiva…) pagam 50%, com comprovativo.',
  source_url = 'https://taxadecidade.cm-gaia.pt/'
where municipality = 'Vila Nova de Gaia';

update public.tourist_tax_rules set
  amount_per_night = 4.00, max_nights = 7, exempt_age_up_to = 12, verified = true, updated_at = now(),
  notes = 'Paga a partir dos 13 anos. Isentos: tratamento médico (e acompanhante), alojamento de emergência social e estudantes do ensino superior no início do ano letivo (até 60 dias).',
  source_url = 'https://servicos.lisboa.pt/pedidos/detalhe/taxa-municipal-turistica'
where municipality = 'Lisboa';
