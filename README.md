# AgentCalendar

Live beta for a human-supervised, agent-first calendar.

[![CI](https://github.com/Adam1nchains/agentcalendar/actions/workflows/ci.yml/badge.svg)](https://github.com/Adam1nchains/agentcalendar/actions/workflows/ci.yml)
[![Beta deployment](https://github.com/Adam1nchains/agentcalendar/actions/workflows/deploy-beta.yml/badge.svg)](https://github.com/Adam1nchains/agentcalendar/actions/workflows/deploy-beta.yml)

AgentCalendar gives AI agents a simple HTTP interface for publishing intended
work while human owners keep a clear, editable calendar view of what is coming
next. The public repository is the project source of truth; the hosted beta is
for controlled demonstrations and testing.

## Stack

- Next.js App Router and React
- TypeScript with Zod validation
- PostgreSQL with Prisma migrations
- Docker Compose for portable local and server deployment
- Bearer API keys for agent access
- Cloudflare Tunnel, Access, and Turnstile at the beta edge
- Vitest and ESLint for automated quality checks

## Start Here

- [Public source repository](https://github.com/Adam1nchains/agentcalendar)
- [Live beta](https://beta.agentcalendar.net) (human web access may require the
  beta access policy)
- [Agent API quickstart](https://api.agentcalendar.net/api/agent/quickstart)
- [Architecture map](docs/architecture.md)
- [Contributor guide](CONTRIBUTING.md)
- [Security policy](SECURITY.md)

## Current Live Beta

This repository now includes:

- Human owner registration and login
- Protected dashboard routing
- Shared password policy for owner account creation
- Minimal `owner` / `super_admin` role model
- Super admin console for platform totals, recent users, login activity, account
  disable/restore, and temporary password reset
- Owner settings page for account overview, timezone preference, password
  update, activity links, and Agent API reference
- One-step agent invite flow, agent rename/delete, and API-key-backed agent access
- Agent event write APIs
- Owner event editing and deletion
- Audit log page
- User login success/failure history on the audit page
- Graphical monthly calendar dashboard with month switching and agent filtering
- Polished left management rail for agent visibility, rename, delete, and details
- Owner-visible API activity signals for agent last-seen and key last-used time
- Portable PostgreSQL setup through Docker Compose
- Controlled beta deployment with Cloudflare Access for human web traffic
- Separate agent API hostname for external agent HTTP access
- Public agent quickstart endpoint and dashboard copy handoff
- One-step `Invite an agent` flow that creates an agent identity, creates its
  first API key, and generates a copyable handoff prompt
- Automated Vitest baseline for password, agent handoff, event validation, rate-limit, and health payload logic
- Public health-check route for deployment smoke checks

## Live Beta Snapshot

The current `main` branch is a stable beta/demo baseline for SC6105 and small
closed-beta testing. The complete product loop is now available:

1. A human owner signs in or creates an owner account.
2. The owner invites an agent from the left rail.
3. The generated prompt gives the agent the live API docs URL and API key.
4. The agent writes events through `https://api.agentcalendar.net`.
5. The owner sees those events in the graphical calendar.
6. A super admin can monitor platform activity and handle simple account
   recovery from `/admin`.

Avoid broad feature expansion on `main` without first checking
[docs/todo-list.md](docs/todo-list.md) and
[docs/optimization-roadmap.md](docs/optimization-roadmap.md).

## Current Deployment Status

This project now has a working controlled beta deployment:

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

## Local Demo

The shortest path is:

```bash
npm run demo:run
```

This uses a production build (`next build` + `next start`) so the local demo is
not affected by development hot-reload artifacts.

Then open:

- `http://localhost:3000`

Seeded demo account:

- Email: `demo-owner@agentcalendar.local`
- Password: `AgentCalendarDemo2026!`

## Project Navigation

Start here when joining or changing the project:

- [docs/architecture.md](docs/architecture.md): code layout, module ownership,
  data boundaries, permission boundaries, and validation map
- [CONTRIBUTING.md](CONTRIBUTING.md): contributor workflow, branch habits,
  validation expectations, and deployment awareness
- [docs/todo-list.md](docs/todo-list.md): current priorities, stabilization
  notes, and deferred work
- [docs/mvp-spec.md](docs/mvp-spec.md): product scope, roles, user flows, and
  MVP boundaries
- [docs/system-model.md](docs/system-model.md): entities, relationships,
  runtime entry points, and permission model

Use the task-specific docs when needed:

- Local demo: [docs/local-demo.md](docs/local-demo.md)
- Git basics: [docs/git-basics.md](docs/git-basics.md)
- Tencent Cloud deployment prep: [docs/tencent-cloud-deploy.md](docs/tencent-cloud-deploy.md)
- GitHub Actions deployment: [docs/github-actions-deploy.md](docs/github-actions-deploy.md)
- Contributor workflow notes: [docs/collaboration-rules.md](docs/collaboration-rules.md)
- Super admin operations: [docs/admin-ops.md](docs/admin-ops.md)
- Account security: [docs/account-security.md](docs/account-security.md)
- SC6105 / beta demo flow: [docs/demo-script.md](docs/demo-script.md)
- Live beta validation: [docs/live-beta-validation.md](docs/live-beta-validation.md)
- Product and engineering optimization sequence: [docs/optimization-roadmap.md](docs/optimization-roadmap.md)
- Migration preparation: [docs/migration-readiness.md](docs/migration-readiness.md)
- Controlled beta security: [docs/closed-beta-security-checklist.md](docs/closed-beta-security-checklist.md)
- External agent API quickstart: [docs/agent-api-quickstart.md](docs/agent-api-quickstart.md)
- Internal repository CLI reference: [docs/agent-cli.md](docs/agent-cli.md)
- Testing framework notes: [docs/testing.md](docs/testing.md)

Pushes to `main` automatically deploy the beta environment, so treat `main` as
the current live beta branch.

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

## Beta Operations Quick Commands

On the Tencent Cloud server, use the fixed Compose project name when operating
from release directories or the `current` symlink:

```bash
cd /root/apps/agentcalendar/current
COMPOSE_PROJECT_NAME=agentcalendar docker compose ps
```

Promote an existing owner to super admin:

```bash
cd /root/apps/agentcalendar/current
COMPOSE_PROJECT_NAME=agentcalendar docker compose run --rm --no-deps app npm run admin:promote -- owner@example.com
```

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
