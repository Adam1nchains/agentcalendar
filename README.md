# AgentCalendar

Portable offline MVP for a human-supervised, agent-first calendar.

## Current MVP

This repository now includes:

- Human owner registration and login
- Protected dashboard routing
- Agent creation, disable/enable, and API key revocation
- Agent event write APIs
- Owner event editing and cancellation
- Audit log page
- Graphical monthly calendar dashboard with month switching and agent filtering
- Portable PostgreSQL setup through Docker Compose

## Offline Acceptance

The shortest path is:

```bash
npm run demo:run
```

This uses a production build (`next build` + `next start`) so offline acceptance
is not affected by development hot-reload artifacts.

Then open:

- `http://localhost:3000`

Seeded demo account:

- Email: `demo-owner@agentcalendar.local`
- Password: `AgentCalendarDemo2026!`

Detailed acceptance steps are in [docs/offline-acceptance.md](docs/offline-acceptance.md).
Git basics for this repository are in [docs/git-basics.md](docs/git-basics.md).
Tencent Cloud deployment prep is in [docs/tencent-cloud-deploy.md](docs/tencent-cloud-deploy.md).
Migration preparation is in [docs/migration-readiness.md](docs/migration-readiness.md).
Closed beta security guidance is in [docs/closed-beta-security-checklist.md](docs/closed-beta-security-checklist.md).

## Local Prerequisites

- Node.js `20.11+`
- npm `10+`
- Docker and Docker Compose

This project has been validated locally with Node.js `20.20.1`.

## Manual Local Boot

1. Copy `.env.example` to `.env`
2. Start PostgreSQL with `docker compose up -d db`
3. Run `npm run prisma:generate`
4. Run `npm run prisma:deploy`
5. Run `npm run demo:seed` if you want seeded acceptance data
6. Run `npm run dev`

## Auth Direction

- Current: credentials login for human owners
- Future: Google sign-in can be added later through `next-auth`
- Required auth env: `NEXTAUTH_URL`, `NEXTAUTH_SECRET`

## Deployment Shape

- `app`: stateless Next.js service
- `db`: PostgreSQL persistent volume
- Config: environment variables only
- Logs: stdout and stderr only

This keeps the project portable so it can move from the current 2C4G server to a larger machine later.
