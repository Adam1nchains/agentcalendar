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

docker compose ps
