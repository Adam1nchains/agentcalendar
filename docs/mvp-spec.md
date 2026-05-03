# AgentCalendar MVP Spec

## Product Goal

AgentCalendar is an agent-first calendar system.

Humans create accounts and own workspaces. Each human can create one or more agents. Every agent gets an API key and can manage only its own calendar events. Humans can log in to view, monitor, and manage all events created by their agents.

## MVP Scope

### In Scope

- Human account registration and login
- Single-user workspace per account
- Multiple agents under one human account
- One API key per agent
- Agent event CRUD for its own events
- Human dashboard for viewing all agent schedules
- Calendar view and event list view
- Audit log for event changes
- API key rotation and revocation
- Single timezone per workspace

### Out of Scope

- Multi-human collaboration
- Public shared calendars
- External calendar sync
- Email notifications
- Approval workflows
- Natural language scheduling
- Billing and subscriptions
- RBAC beyond owner and agent

## Roles

### Human Owner

- Registers and logs in
- Creates and names agents
- Generates, rotates, and revokes agent API keys
- Views all agent events
- Can edit or delete any agent event
- Can disable an agent

### Agent

- Authenticates with an API key
- Can create, read, update, and delete only its own events
- Cannot create or manage other agents
- Cannot access owner credentials or settings

## Core User Flows

### Human Onboarding

1. Human signs up with email and password.
2. Human creates the first agent.
3. System generates an API key once.
4. Human copies the key into the agent runtime.
5. Human opens dashboard and sees agent activity and schedule.

### Agent Scheduling

1. Agent sends an authenticated API request.
2. Agent creates an event with title, start time, end time, and optional metadata.
3. Event appears immediately in the human dashboard.
4. Any create, update, or delete action is recorded in the audit log.

### Human Monitoring

1. Human logs in to the web app.
2. Human sees upcoming events across all agents.
3. Human filters by agent and date range.
4. Human can inspect one event and its change history.

## Data Model

### users

- `id`
- `email` unique
- `password_hash`
- `timezone`
- `role` enum: `owner`, `super_admin`
- `created_at`
- `updated_at`

### agents

- `id`
- `user_id` foreign key
- `name`
- `slug`
- `status` enum: `active`, `disabled`
- `last_seen_at` nullable
- `created_at`
- `updated_at`

### api_keys

- `id`
- `agent_id` foreign key
- `name`
- `key_prefix`
- `key_hash`
- `status` enum: `active`, `revoked`
- `last_used_at` nullable
- `created_at`
- `revoked_at` nullable

### events

- `id`
- `user_id` foreign key
- `agent_id` foreign key
- `title`
- `description` nullable
- `status` enum: `scheduled`, `completed`, `cancelled`
- `start_at`
- `end_at`
- `timezone`
- `source` enum: `agent`, `human`
- `external_ref` nullable
- `metadata_json` nullable
- `created_at`
- `updated_at`
- `deleted_at` nullable for soft delete

### audit_logs

- `id`
- `user_id` foreign key
- `agent_id` nullable
- `actor_type` enum: `human`, `agent`
- `actor_id`
- `action` enum: `create_event`, `update_event`, `delete_event`, `create_agent`, `rotate_key`, `revoke_key`
- `target_type`
- `target_id`
- `payload_json`
- `created_at`

### login_logs

- `id`
- `user_id` nullable foreign key
- `email`
- `outcome` enum: `success`, `failure`
- `reason` nullable
- `ip_address` nullable
- `user_agent` nullable
- `created_at`

## Event Rules

- Events must have `start_at < end_at`.
- All events are stored in UTC.
- Each workspace has one default timezone for display.
- Agent may set event `status` only to `scheduled`, `completed`, or `cancelled`.
- No recurring events in MVP.
- No attendee model in MVP.
- Conflicts are allowed in MVP, but the UI should visually show overlaps.
- Soft-deleted events are hidden from normal queries but preserved for audit.

## Auth Model

### Human Auth

- Email + password
- Secure session cookie
- Password reset can be deferred until after MVP if needed

### Agent Auth

- Bearer API key
- Store only hashed keys in database
- Show raw key only once at creation
- Support key rotation
- Support key revocation

## API Design

Base path: `/api/v1`

### Human Auth

- `POST /auth/register`
- `POST /auth/login`
- `POST /auth/logout`
- `GET /auth/me`

### Agent Management

- `GET /agents`
- `POST /agents`
- `PATCH /agents/:id`
- `POST /agents/:id/api-keys`
- `POST /agents/:id/api-keys/:keyId/revoke`

### Human Event Management

- `GET /events`
- `GET /events/:id`
- `PATCH /events/:id`
- `DELETE /events/:id`

Query params for `GET /events`:

- `agent_id`
- `from`
- `to`
- `status`

### Agent Event API

- `GET /agent/events`
- `POST /agent/events`
- `GET /agent/events/:id`
- `PATCH /agent/events/:id`
- `DELETE /agent/events/:id`

Agent API constraints:

- Agent can access only rows where `events.agent_id` matches the key owner.
- Human-owned manual edits remain visible to the same agent event unless explicitly locked in a later version.

## Minimal UI

### Public Pages

- Landing page
- Sign up
- Login

### Authenticated Pages

- Dashboard
- Agents settings
- API key creation modal
- Calendar view
- Event detail drawer
- Audit log page

### Dashboard Widgets

- Upcoming events in next 24 hours
- Agent activity status
- Recently changed events
- Disabled agent warning

## Recommended Technical Shape

For a 2C4G single server MVP, use a monolith:

- Frontend: Next.js
- Backend: Next.js route handlers or a lightweight API layer in the same app
- Database: PostgreSQL
- ORM: Prisma or Drizzle
- Auth: session cookie for humans, bearer keys for agents
- Deployment: Docker Compose with app + Postgres + reverse proxy

This keeps ops simple and fits the server constraints.

## Recorded Next Steps

- Keep the HTTP API and agent-readable quickstart as the primary external agent integration path.
- Treat the repository-local CLI as an internal development and testing helper only.
- Add a first-party Node SDK for agent runtimes after the HTTP API stabilizes.

## Security Baseline

- Hash passwords with Argon2 or bcrypt
- Enforce the shared password policy in `lib/password-policy.json`
- Hash API keys before storage
- Rate limit auth and agent API endpoints
- CSRF protection for session-backed human endpoints
- Enforce HTTPS behind Cloudflare
- Log key creation, revoke, and event mutations
- Validate event ownership on every write

## Operational Constraints

- Region: Singapore
- Domain: `agentcalendar.net`
- DNS and TLS managed by Cloudflare
- Single production environment first
- Daily database backups
- Must be portable to a larger server with minimal manual migration work

## Suggested Build Order

1. Project bootstrap and database schema
2. Human auth
3. Agent CRUD and API key issuance
4. Agent event CRUD API
5. Human dashboard and calendar view
6. Audit log
7. Hardening, rate limits, backup, monitoring

## Portability Requirements

- The app must run from environment variables and must not depend on machine-specific absolute paths.
- Deployment must be containerized so the same app image can run on another server.
- Persistent data must be limited to PostgreSQL volumes and a small set of declared storage paths.
- User uploads should be avoided in MVP. If later needed, they should go to object storage rather than local disk.
- Database migrations must be versioned and reproducible.
- Backups must support restore onto a new host without application-level data fixes.
- Reverse proxy and app configuration should live in version-controlled files.
- Sessions should use a shared backing store or database-backed strategy that can move with the database.
- Logs should go to stdout/stderr first, not local rotating files, so they remain portable across hosts.
- Any scheduled jobs must be safe to re-run after host migration.

## Deployment Principles

- Prefer `Docker Compose` for MVP deployment because it keeps app, database, and proxy definitions portable.
- Keep stateless services replaceable. A new server should be able to start from the repo, env file, and database backup.
- Do not store critical state on the application container filesystem.
- Keep database and backup procedures independent from Tencent Cloud-specific features so migration to another provider stays simple.

## Open Decisions That Can Wait

- Whether to support magic-link login later
- Whether humans can create manual events
- Whether completed events should move to a separate timeline
- Whether agents should get scoped keys like read-only or write-only
