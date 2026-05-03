#!/usr/bin/env bash

set -euo pipefail

APP_ROOT="${APP_ROOT:-$HOME/apps/agentcalendar}"
RELEASE_DIR="${APP_RELEASE_DIR:-$PWD}"
ENV_FILE="${APP_ENV_FILE:-$APP_ROOT/.env}"
CURRENT_LINK="$APP_ROOT/current"
export COMPOSE_PROJECT_NAME="${COMPOSE_PROJECT_NAME:-agentcalendar}"

cd "$RELEASE_DIR"

if [ ! -f "$ENV_FILE" ]; then
  echo "Missing $ENV_FILE" >&2
  exit 1
fi

ln -sfn "$ENV_FILE" .env

echo "Deploying release: $RELEASE_DIR"
echo "Compose project: $COMPOSE_PROJECT_NAME"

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

ln -sfn "$RELEASE_DIR" "$CURRENT_LINK"
echo "Current release linked at $CURRENT_LINK"

docker compose ps
