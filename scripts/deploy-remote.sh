#!/usr/bin/env bash

set -euo pipefail

APP_DIR="${APP_DIR:-$HOME/apps/agentcalendar}"

cd "$APP_DIR"

if [ ! -f .env ]; then
  echo "Missing $APP_DIR/.env" >&2
  exit 1
fi

docker compose up -d db
docker compose build app
docker compose run --rm app npm run prisma:deploy
docker compose up -d app

echo "Waiting for app health check..."
for attempt in $(seq 1 30); do
  if curl -fsS "http://127.0.0.1:3000/api/agent/health" >/dev/null; then
    echo "Health check passed."
    break
  fi

  if [ "$attempt" -eq 30 ]; then
    echo "Health check failed after $attempt attempts." >&2
    docker compose logs app --tail=100 >&2
    exit 1
  fi

  sleep 2
done

docker compose ps
