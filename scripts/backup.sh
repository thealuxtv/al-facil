#!/usr/bin/env bash
# Exporta a base de dados do Supabase e encripta-a com uma frase-passe.
# Uso: SUPABASE_DB_URL=... BACKUP_PASSPHRASE=... bash scripts/backup.sh <pasta-de-saída>
# Precisa de Docker (usa a imagem oficial postgres:17 para o pg_dump) e de gpg.
set -euo pipefail

OUT_DIR="${1:-backup-out}"
: "${SUPABASE_DB_URL:?Falta SUPABASE_DB_URL}"
: "${BACKUP_PASSPHRASE:?Falta BACKUP_PASSPHRASE}"
if [ "${#BACKUP_PASSPHRASE}" -lt 20 ]; then
  echo "BACKUP_PASSPHRASE demasiado curta (mínimo 20 caracteres)." >&2
  exit 1
fi

STAMP="$(date -u +%Y-%m-%dT%H%MZ)"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
mkdir -p "$OUT_DIR"

dump() {
  docker run --rm -e PGURL="$SUPABASE_DB_URL" postgres:17 \
    sh -c 'pg_dump "$PGURL" --no-owner --no-privileges '"$*"
}

# 1) Esquema e dados da app (casas, reservas, hóspedes, boletins, regras de taxa)
dump "--schema=public" > "$WORK/public.sql"
# 2) Contas dos proprietários (só dados; a estrutura é gerida pelo Supabase)
dump "--data-only --table=auth.users --table=auth.identities" > "$WORK/auth_users.sql"

tar -C "$WORK" -czf "$WORK/al-facil-$STAMP.tar.gz" public.sql auth_users.sql
rm -f "$WORK/public.sql" "$WORK/auth_users.sql"

# Encriptação simétrica AES-256; a frase-passe entra por stdin (nunca na linha de comandos)
printf '%s' "$BACKUP_PASSPHRASE" | gpg --batch --yes --quiet --pinentry-mode loopback --passphrase-fd 0 \
  --symmetric --cipher-algo AES256 \
  -o "$OUT_DIR/al-facil-$STAMP.tar.gz.gpg" "$WORK/al-facil-$STAMP.tar.gz"

echo "Backup criado: $OUT_DIR/al-facil-$STAMP.tar.gz.gpg ($(du -h "$OUT_DIR/al-facil-$STAMP.tar.gz.gpg" | cut -f1))"
