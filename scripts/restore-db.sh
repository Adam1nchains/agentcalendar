#!/bin/zsh
set -euo pipefail

ROOT_DIR=$(cd "$(dirname "$0")/.." && pwd)
cd "$ROOT_DIR"

if [[ $# -lt 1 ]]; then
  echo "Usage: ./scripts/restore-db.sh <backup-file.sql>" >&2
  exit 1
fi

BACKUP_FILE="$1"

if [[ ! -f "$BACKUP_FILE" ]]; then
  echo "Backup file not found: $BACKUP_FILE" >&2
  exit 1
fi

echo "Restoring PostgreSQL backup from $BACKUP_FILE"
cat "$BACKUP_FILE" | docker compose exec -T db psql -U agentcalendar agentcalendar
echo "Restore complete."
