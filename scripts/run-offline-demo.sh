#!/bin/zsh
set -euo pipefail

ROOT_DIR=$(cd "$(dirname "$0")/.." && pwd)
cd "$ROOT_DIR"

if [[ -z "${NVM_DIR:-}" ]]; then
  export NVM_DIR="$HOME/.nvm"
fi

if [[ -s "$NVM_DIR/nvm.sh" ]]; then
  . "$NVM_DIR/nvm.sh"
  nvm use 20 >/dev/null
fi

export DATABASE_URL="postgresql://agentcalendar:agentcalendar@localhost:5432/agentcalendar?schema=public"
export APP_URL="http://localhost:3000"
export NEXTAUTH_URL="http://localhost:3000"
export NEXTAUTH_SECRET="agentcalendar-local-demo-secret-32-chars"

if [[ ! -f .env ]]; then
  cp .env.example .env
fi

docker compose up -d db
npm run prisma:generate
node scripts/seed-demo.cjs
npm run build

echo
echo "Open http://localhost:3000 in your browser."
echo "Demo owner email: demo-owner@agentcalendar.local"
echo "Demo owner password: AgentCalendarDemo2026!"
echo

npm run start
