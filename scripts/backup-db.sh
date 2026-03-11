#!/bin/zsh
set -euo pipefail

ROOT_DIR=$(cd "$(dirname "$0")/.." && pwd)
cd "$ROOT_DIR"

TIMESTAMP=$(date +"%Y%m%d-%H%M%S")
DEFAULT_OUTPUT="backups/agentcalendar-${TIMESTAMP}.sql"
OUTPUT_PATH="${1:-$DEFAULT_OUTPUT}"

mkdir -p "$(dirname "$OUTPUT_PATH")"

echo "Writing PostgreSQL backup to $OUTPUT_PATH"
docker compose exec -T db pg_dump -U agentcalendar agentcalendar > "$OUTPUT_PATH"
echo "Backup complete."
