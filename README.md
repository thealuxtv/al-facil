# AL Fácil

Gestão simples para pequenos Alojamentos Locais em Portugal: reservas importadas do Airbnb e do Booking, check-in online do hóspede, boletins SIBA e taxa turística por município.

Stack: **Next.js 15** (App Router, TypeScript, Tailwind) + **Supabase** (Postgres, autenticação, RLS). Publicado no **Netlify** (plano grátis permite uso comercial), com tarefas diárias e backups no **GitHub Actions**.

## O que já funciona (MVP)

| Área | Rota | Estado |
|---|---|---|
| Login e registo (email + palavra-passe) | `/login` | ✅ |
| Painel: próximas chegadas, alertas, totais do mês | `/painel` | ✅ |
| Casas: criar, ligar calendários iCal, sincronizar, reserva manual | `/casas` | ✅ |
| Reserva: hóspedes, estado SIBA, cálculo da taxa, link de check-in | `/reservas/[id]` | ✅ |
| Check-in público do hóspede (EN/PT, sem conta) | `/c/[token]` | ✅ |
| Boletins SIBA: lista, exportação CSV, marcar como enviados | `/siba` | ✅ (envio manual) |
| Taxa turística: resumo mensal por município | `/taxa` | ✅ |
| Tarefa diária: sincronizar calendários e apagar dados com mais de 1 ano | `/api/cron/sync` + GitHub Actions | ✅ |
| Backup diário encriptado da base de dados | GitHub Actions | ✅ |

### Ainda por fazer

- **Envio automático ao SIBA.** Por agora exporta-se um CSV para introduzir no portal. O formato oficial (ficheiro ou webservice) está no manual de utilizador do SIBA e deve ser implementado em `src/lib/siba.ts`.
- **Valores da taxa turística.** Os valores em `supabase/migrations/0001_init.sql` são exemplos marcados `verified = false`. Confirma cada um no regulamento da câmara e atualiza a tabela `tourist_tax_rules`.
- Avisos por WhatsApp/email, mensagens automáticas, guia do hóspede com IA, limpezas, faturação (fases seguintes do protótipo).

## Ver a app sem configurar nada (modo demonstração)

Se não existir `.env.local`, a app arranca em **modo demonstração**: sem login, sem base de dados e com casas, reservas e hóspedes fictícios em memória. Tudo o que fizeres funciona (criar casas, reservas, fazer o check-in como hóspede), mas volta ao início quando reinicias o servidor.

```bash
npm install
npm run dev
```

Abre http://localhost:3000. Para testar o check-in do hóspede, abre uma reserva, copia o link de check-in e abre-o noutra janela.

## Como pôr a correr (com Supabase)

1. **Supabase:** cria um projeto em [supabase.com](https://supabase.com). No *SQL Editor*, corre o conteúdo de `supabase/migrations/0001_init.sql` e depois o de `supabase/migrations/0002_grants.sql`.
2. **Variáveis de ambiente:** copia `.env.example` para `.env.local` e preenche com os valores de *Project Settings → API*.
3. **Instalar e arrancar:**
   ```bash
   npm install
   npm run dev
   ```
   Abre http://localhost:3000, cria uma conta e adiciona uma casa.
4. **Testes:** `npm test` (cálculo da taxa, leitura de iCal, CSV do SIBA).

### Publicar no Netlify

1. Em [netlify.com](https://netlify.com), *Add new site → Import an existing project* e escolhe este repositório. O `netlify.toml` já tem a configuração de build.
2. Em *Site configuration → Environment variables*, define as variáveis do `.env.example`, com `NEXT_PUBLIC_SITE_URL` = o endereço final da app e `CRON_SECRET` = um valor longo e aleatório.
3. No Supabase, em *Authentication → URL Configuration*, põe o endereço da app em *Site URL*.

### Tarefas diárias no GitHub Actions

Em *Settings → Secrets and variables → Actions* do repositório, cria estes secrets:

| Secret | Valor | Usado por |
|---|---|---|
| `APP_URL` | Endereço público da app (ex.: `https://alfacil.netlify.app`) | Sincronização diária |
| `CRON_SECRET` | O mesmo valor definido no Netlify | Sincronização diária |
| `SUPABASE_DB_URL` | Supabase → *Connect* → **Session pooler** (URI com a palavra-passe) | Backup |
| `BACKUP_PASSPHRASE` | Frase longa e aleatória (mínimo 20 caracteres) | Backup |

- **Sincronização** (`.github/workflows/daily-sync.yml`): todos os dias às 06:00 UTC chama `/api/cron/sync`, que importa os calendários e apaga os dados de hóspedes com mais de um ano.
- **Backup** (`.github/workflows/backup.yml`): todos os dias às 03:30 UTC exporta a base de dados, encripta-a com AES-256 e guarda-a como artefacto privado durante 30 dias.

Podes correr qualquer um à mão em *Actions → (workflow) → Run workflow*. Usa o **Session pooler** e não a ligação direta, porque os servidores do GitHub não suportam IPv6.

> O repositório tem de ser **privado**. Guarda a `BACKUP_PASSPHRASE` também fora do GitHub (num gestor de palavras-passe): sem ela, os backups não podem ser abertos.

### Restaurar um backup

1. Em *Actions → Backup diário*, abre a execução que queres e descarrega o artefacto.
2. Desencripta e extrai:
   ```bash
   gpg -d al-facil-AAAA-MM-DDTHHMMZ.tar.gz.gpg | tar -xz
   ```
   Ficas com `public.sql` (casas, reservas, hóspedes, boletins) e `auth_users.sql` (contas).
3. Para restaurar num projeto Supabase **novo e vazio**: primeiro `auth_users.sql`, depois `public.sql`, com `psql "<SUPABASE_DB_URL>" -f ficheiro.sql`.

## Estrutura

```
src/
  app/
    (app)/            páginas do proprietário (precisam de sessão)
    c/[token]/        check-in público do hóspede
    api/              exportação SIBA e tarefa agendada
    login/
  lib/
    tourist-tax.ts    cálculo da taxa turística (testado)
    ical.ts, sync.ts  importação de calendários
    siba.ts           exportação dos boletins
    queries.ts        leitura de reservas e estados
    supabase/         clientes (sessão e service role)
supabase/migrations/  esquema da base de dados e políticas RLS
tests/                testes unitários (Vitest)
```

## Segurança e dados pessoais

- Todas as tabelas têm **Row Level Security**: cada proprietário só vê as suas casas, reservas e hóspedes.
- O check-in público usa um token aleatório por reserva e a *service role* só no servidor. Nunca exponhas `SUPABASE_SERVICE_ROLE_KEY` no browser.
- Os dados dos hóspedes são apagados automaticamente um ano depois do fim da estadia.
- Antes de ir para produção: política de privacidade, termos de serviço e revisão do tratamento de dados (RGPD).
