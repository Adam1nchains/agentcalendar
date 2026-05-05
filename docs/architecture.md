# Architecture Map

This document is the working map for AgentCalendar contributors. It explains
where code belongs, how product modules are split, and which documents to read
before changing core behavior.

## Governance Principles

AgentCalendar uses these lightweight principles to keep a small-team product
understandable:

1. Keep code categories clear.
2. Split features into reviewable, useful modules.
3. Put features in the category that owns them.
4. Keep matching documentation for core behavior.
5. Maintain a top-level navigation brain.
6. Prioritize user paths over internal convenience.
7. Keep the data model explicit.
8. Keep permission and security boundaries explicit.
9. Keep a minimal validation loop for important changes.

These principles are not process decoration. They decide where new work should
go and what needs to be updated when behavior changes.

## Repository Map

| Path | Responsibility | Notes |
|---|---|---|
| `app/` | Next.js App Router pages, layouts, API routes, and route-level CSS imports | Keep route files focused on routing, session loading, and composing feature modules. |
| `app/api/` | HTTP endpoints for owners, agents, settings, auth, and admin operations | Route handlers should validate input, enforce auth, call `lib/`, and return safe responses. |
| `components/` | React UI components grouped by product area | Prefer feature folders such as `dashboard`, `auth`, `settings`, and `admin`. |
| `lib/` | Business logic, validation, auth helpers, data loading, rate limiting, and shared utilities | Keep reusable rules here instead of duplicating logic inside pages or components. |
| `prisma/` | Database schema and migrations | Schema changes must be paired with migrations and docs updates when behavior changes. |
| `tests/` | Fast Vitest unit tests for stable logic | Prioritize validation, permissions, prompt generation, filtering rules, health checks, and rate limits. |
| `docs/` | Product, architecture, API, deployment, testing, and operations documentation | Docs should describe current behavior, not historical intentions. |
| `scripts/` | Local/demo/deployment/maintenance scripts | Scripts that affect beta deployment or data recovery need documentation. |
| `.github/` | GitHub Actions, issue forms, and pull request template | Changes here affect collaboration and deployment process. |
| `public/` | Static assets such as favicons and hero graphics | Keep generated or experimental image sources outside this folder unless they are used by the app. |

## Runtime Entry Points

| Entry point | Audience | Purpose | Protection |
|---|---|---|---|
| `https://beta.agentcalendar.net` | Human owners and super admins | Web app, dashboard, settings, admin console | Cloudflare Access plus app authentication |
| `https://api.agentcalendar.net/api/agent/*` | AI agents | Agent event API and quickstart | Bearer API key for protected agent routes |
| `/dashboard` | Signed-in owners | Main calendar workspace | Owner session |
| `/admin` | Super admins | Beta platform operations | `super_admin` session |
| `/api/agent/quickstart` | Agents and owners | Public markdown quickstart for agent onboarding | Public, cacheable |
| `/api/agent/health` | Deployment checks | Health payload for smoke checks | Public, minimal payload |

The API hostname should stay narrow. It is for `/api/agent/*`, not for owner
web pages.

## Feature Module Map

| Product area | Pages / routes | UI components | Business logic | Main docs |
|---|---|---|---|---|
| Landing and account entry | `app/page.tsx`, `app/login/page.tsx`, `app/register/page.tsx`, `app/api/login`, `app/api/register`, `app/api/logout` | `components/auth/*` | `lib/auth.ts`, `lib/session.ts`, `lib/password*.ts`, `lib/login-policy.ts`, `lib/login-log.ts`, `lib/rate-limit.ts` | `docs/account-security.md`, `docs/mvp-spec.md` |
| Dashboard calendar | `app/dashboard/page.tsx`, `app/api/events/*` | `components/dashboard/calendar-*`, `components/dashboard/dashboard-*` | `lib/dashboard-data.ts`, `lib/events.ts`, `lib/audit.ts` | `docs/mvp-spec.md`, `docs/system-model.md`, `docs/todo-list.md` |
| Agent invite and management | `app/api/agents/*` | `components/dashboard/agent-*`, `components/dashboard/invite-agent-form.tsx` | `lib/agents.ts`, `lib/agent-quickstart*.ts`, `lib/audit.ts` | `docs/agent-api-quickstart.md`, `docs/system-model.md` |
| Agent HTTP API | `app/api/agent/events/*`, `app/api/agent/quickstart`, `app/api/agent/health` | No owner UI required except dashboard handoff surfaces | `lib/agent-auth.ts`, `lib/events.ts`, `lib/rate-limit.ts`, `lib/health.ts` | `docs/agent-api-quickstart.md`, `docs/agent-interface.json`, `docs/testing.md` |
| Owner settings | `app/settings/page.tsx`, `app/api/settings/*` | `components/settings/*` | `lib/auth.ts`, `lib/password-policy.ts`, `lib/timezone.ts` | `docs/account-security.md`, `docs/system-model.md` |
| Super admin | `app/admin/page.tsx`, `app/api/admin/*` | `components/admin/*` | `lib/admin.ts`, `lib/auth.ts`, `lib/password-policy.ts`, `lib/login-log.ts` | `docs/admin-ops.md`, `docs/system-model.md` |
| Audit and login history | `app/audit/page.tsx` | Mostly route-level rendering today | `lib/audit.ts`, `lib/login-log.ts` | `docs/system-model.md`, `docs/account-security.md` |
| Deployment | `.github/workflows/deploy-beta.yml`, `scripts/deploy-remote.sh`, `Dockerfile`, `docker-compose.yml` | Not applicable | `lib/health.ts`, environment config in `lib/config.ts` | `docs/github-actions-deploy.md`, `docs/tencent-cloud-deploy.md`, `docs/migration-readiness.md` |
| Testing | `tests/unit/*` | Not applicable | Pure logic modules under `lib/` | `docs/testing.md`, `CONTRIBUTING.md` |

## Data Model Boundary

The source of truth is `prisma/schema.prisma`. The narrative model is
documented in `docs/system-model.md`.

Core ownership rules:

- `User` owns a workspace.
- `Agent` belongs to one `User`.
- `ApiKey` belongs to one `Agent`.
- `Event` belongs to one `User` and may belong to one `Agent`.
- Human-created personal events have `agentId = null`.
- Agent-created events are scoped to the authenticated agent.
- Deleting an agent removes its API keys and associated events through the
  current application flow.

When changing schema:

1. Update `prisma/schema.prisma`.
2. Add a migration.
3. Update `docs/system-model.md` if relationships or permissions change.
4. Update tests when validation or access rules change.
5. Mention deployment impact in the pull request.

## Permission Boundary Map

| Actor | Can do | Cannot do |
|---|---|---|
| Public visitor | View landing, sign in, register when enabled, read public agent quickstart | Access dashboard, owner events, admin, or protected agent event APIs |
| Owner | Manage own account, invite agents, rename/delete agents, create/edit/delete own workspace events, view own audit/login history | Manage other owners, use admin console, access another owner's workspace |
| Agent | Use Bearer API key to list/create/update/cancel/upsert its own events | Access owner web UI, manage users, manage other agents, issue keys, read another agent's events |
| Super admin | View beta platform totals, recent users, login activity, disable/restore users, issue temporary passwords | Browse full owner workspaces or delete users in the current beta |
| GitHub Actions deploy key | Copy repository to Tencent Cloud and run deployment script | Act as an application user or read production secrets from the repo |

If a change crosses one of these boundaries, update `docs/system-model.md`,
`docs/account-security.md`, or `docs/admin-ops.md`.

## User Path Map

The main product loop should remain easy to demonstrate:

1. Owner signs in or creates an account.
2. Owner opens the dashboard.
3. Owner uses `Invite an agent`.
4. Owner copies the generated prompt to an AI agent.
5. Agent reads the quickstart and writes events through the agent API.
6. Owner sees agent events on the calendar.
7. Owner filters, edits, or deletes events and agents as needed.

Before adding a feature, identify which step it improves. If it does not
improve this loop, account safety, deployment stability, or collaborator
understanding, keep it out of the beta unless there is strong tester evidence.

## Validation Map

| Change type | Minimum validation |
|---|---|
| Docs only | Proofread changed links and commands |
| UI only | `npm run build` plus manual browser check when practical |
| API, auth, permissions, rate limit, event validation | `npm test` and `npm run build` |
| Database schema | Migration review, `npm run prisma:deploy` path awareness, `npm test`, `npm run build` |
| Deployment scripts or GitHub Actions | Review `docs/github-actions-deploy.md`, check workflow logs, confirm health endpoint |
| Agent quickstart or handoff prompt | `npm test`, read generated prompt as if you are an external agent |

The detailed testing baseline is in `docs/testing.md`.

## Where To Change Things

Use this quick guide before editing:

- Change the main month calendar UI: start in
  `components/dashboard/calendar-workspace.tsx` and
  `components/dashboard/calendar-grid.tsx`.
- Change shared dashboard calendar event/day/agent types or local date helpers:
  start in `components/dashboard/calendar-model.ts`.
- Change the synchronized left-rail mini calendar: start in
  `components/dashboard/mini-calendar.tsx` and
  `components/dashboard/dashboard-sidebar.tsx`.
- Change left-rail agent visibility or management: start in
  `components/dashboard/agents-panel.tsx`,
  `components/dashboard/agent-management-card.tsx`, and `lib/agents.ts`.
- Change event create/edit fields: start in
  `components/dashboard/calendar-event-form-fields.tsx` and `lib/events.ts`.
- Change dashboard data loading or filtering: start in `lib/dashboard-data.ts`.
- Change agent invite prompt text: start in `lib/agent-quickstart-shared.ts`
  and `lib/agent-quickstart.ts`.
- Change agent API permissions: start in `lib/agent-auth.ts` and
  `app/api/agent/*`.
- Change owner event API behavior: start in `app/api/events/*` and
  `lib/events.ts`.
- Change account security: start in `lib/password-policy.ts`,
  `lib/login-policy.ts`, `lib/rate-limit.ts`, and `docs/account-security.md`.
- Change admin operations: start in `app/admin/page.tsx`,
  `app/api/admin/*`, and `docs/admin-ops.md`.
- Change deployment: start in `.github/workflows/deploy-beta.yml`,
  `scripts/deploy-remote.sh`, and `docs/github-actions-deploy.md`.

## Documentation Ownership

| Document | Purpose |
|---|---|
| `README.md` | Top-level project brain and navigation |
| `docs/architecture.md` | Code, module, data, permission, and validation map |
| `docs/mvp-spec.md` | Current product scope and user flows |
| `docs/system-model.md` | Entities, relationships, runtime entry points, permissions |
| `docs/agent-api-quickstart.md` | Human-readable external agent API usage |
| `docs/agent-cli.md` | Internal repository CLI reference for development and manual testing |
| `docs/agent-interface.json` | Machine-readable agent interface summary |
| `docs/account-security.md` | Human account, registration switch, password, and login security baseline |
| `docs/admin-ops.md` | Super admin operations and safe recovery procedures |
| `docs/live-beta-validation.md` | Production-path smoke and end-to-end validation record |
| `docs/closed-beta-security-checklist.md` | Controlled beta exposure and security checklist |
| `docs/demo-script.md` | SC6105 and beta product demonstration walkthrough |
| `docs/local-demo.md` | Local demo boot and acceptance path |
| `docs/collaboration-rules.md` | Lightweight team workflow rules |
| `docs/git-basics.md` | Intro Git operations and recovery notes |
| `docs/tencent-cloud-deploy.md` | Tencent Cloud manual deployment and server setup notes |
| `docs/migration-readiness.md` | Portability, backup, and migration preparation |
| `docs/optimization-roadmap.md` | Product, UI, and engineering optimization sequence |
| `docs/testing.md` | Test categories and validation expectations |
| `docs/github-actions-deploy.md` | Automated beta deployment |
| `docs/todo-list.md` | Current priorities and stabilization notes |
| `CONTRIBUTING.md` | Contributor workflow and pull request expectations |

When behavior changes, update the smallest relevant document. When a new
contributor needs to understand the whole project, start with `README.md`, then
this document, then the feature-specific docs.
