# AgentCalendar

Portable offline MVP for a human-supervised, agent-first calendar.

## Current MVP

This repository now includes:

- Human owner registration and login
- Protected dashboard routing
- Shared password policy for owner account creation
- Minimal `owner` / `super_admin` role model
- Agent creation, disable/enable, and API key revocation
- Agent event write APIs
- Owner event editing and cancellation
- Audit log page
- User login success/failure history on the audit page
- Graphical monthly calendar dashboard with month switching and agent filtering
- Polished left management rail for agent and API key controls
- Owner-visible API activity signals for agent last-seen and key last-used time
- Portable PostgreSQL setup through Docker Compose
- Closed beta deployment with Cloudflare Access for human web traffic
- Separate agent API hostname for external agent HTTP access
- Public agent quickstart endpoint and dashboard copy handoff
- First-use dashboard checklist for connecting an agent end to end
- Automated Vitest baseline for password, agent handoff, event validation, rate-limit, and health payload logic
- Public health-check route for deployment smoke checks

## Current Deployment Status

This project now has a working closed beta deployment:

- Human web: `https://beta.agentcalendar.net`
- Agent API: `https://api.agentcalendar.net`

The live split is:

- `beta.agentcalendar.net`
  - protected by Cloudflare Access
  - used by human owners
- `api.agentcalendar.net`
  - not protected by Cloudflare Access
  - restricted by application middleware to `/api/agent/*`
  - used by external agent runtimes over HTTP API

The following production-path checks have already been validated:

- Cloudflare Access protects the human-facing hostname
- Tencent Cloud server runs the app and PostgreSQL through Docker Compose
- Cloudflare Tunnel routes both hostnames to the server
- Human owners can log in to the protected beta site
- External agent HTTP calls can authenticate against the live API hostname
- Agent-created events appear in the owner dashboard calendar
- AI agents can read `https://api.agentcalendar.net/api/agent/quickstart`
- The deployment script verifies `http://127.0.0.1:3000/api/agent/health` after restart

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
Contributor onboarding is in [CONTRIBUTING.md](CONTRIBUTING.md).
Git basics for this repository are in [docs/git-basics.md](docs/git-basics.md).
Tencent Cloud deployment prep is in [docs/tencent-cloud-deploy.md](docs/tencent-cloud-deploy.md).
GitHub Actions deployment setup is in [docs/github-actions-deploy.md](docs/github-actions-deploy.md).
Contributor workflow notes are in [docs/collaboration-rules.md](docs/collaboration-rules.md).
Core data and permission relationships are documented in [docs/system-model.md](docs/system-model.md).
Super admin operations are documented in [docs/admin-ops.md](docs/admin-ops.md).
Account security rules are documented in [docs/account-security.md](docs/account-security.md).
Pushes to `main` automatically deploy the beta environment, so treat `main` as
the current live beta branch.
Current prioritized work is tracked in [docs/todo-list.md](docs/todo-list.md).
The next product and engineering optimization sequence is in [docs/optimization-roadmap.md](docs/optimization-roadmap.md).
Migration preparation is in [docs/migration-readiness.md](docs/migration-readiness.md).
Closed beta security guidance is in [docs/closed-beta-security-checklist.md](docs/closed-beta-security-checklist.md).
External agent API quickstart is in [docs/agent-api-quickstart.md](docs/agent-api-quickstart.md).
Testing framework notes are in [docs/testing.md](docs/testing.md).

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
