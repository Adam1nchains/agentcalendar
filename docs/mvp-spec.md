# AgentCalendar MVP Spec

## Product Goal

AgentCalendar is a human-owned calendar system for AI agents.

A human owner creates an account, invites one or more agents, and monitors the
work those agents publish into a shared calendar. Agents do not use the web UI;
they use API keys and HTTP endpoints to create, update, delete, list, and upsert
their own scheduled work.

## Current MVP Scope

### In Scope

- Human account registration, login, and logout
- Single-owner workspace per account
- Multiple agents under one human owner
- One generated primary API key per invited agent in the normal owner flow
- One-step agent invite package that creates an agent, creates the first API
  key, and generates a copyable prompt for the agent
- Agent event CRUD and idempotent upsert for that agent's own events
- Human dashboard for viewing and managing owner events and agent events
- Month calendar view with agent filtering
- Owner event creation, editing, deletion, and optional assignment to an agent
- Optional owner-side in-app reminders for events
- Audit log for important workspace actions
- Login history for owner account monitoring
- Minimal super admin console for beta operations
- Single display timezone per account

### Out of Scope

- Multi-owner team workspaces
- Public shared calendars
- External Google/Apple/Outlook calendar sync
- Email notifications
- Agent-authored reminder settings
- Approval workflows
- Natural-language scheduling inside AgentCalendar
- Billing and subscriptions
- Enterprise RBAC beyond owner, super admin, and agent boundaries
- SDK packaging for agents

## Roles

### Human Owner

- Registers and signs in to the web app
- Invites, renames, and deletes agents in their workspace
- Receives a one-time raw API key as part of the agent invite package
- Uses the ordinary UI's invite-and-delete model for agent access; lower-level
  key creation/revocation routes are retained as advanced owner APIs, not as the
  main product path
- Views all owner and agent events in the workspace calendar
- Creates personal events or assigns owner-created events to an agent
- Edits or deletes workspace events
- Reviews workspace audit logs and login history

### AI Agent

- Authenticates with a bearer API key
- Reads the live quickstart at `/api/agent/quickstart`
- Creates, reads, updates, deletes, lists, and upserts only its own events
- Cannot create users, manage other agents, view owner credentials, or access
  the owner web session

### Super Admin

- Signs in through the same owner login flow after promotion
- Views beta platform totals and recent login activity
- Disables or restores owner accounts for beta safety operations
- Issues temporary passwords for beta account recovery
- Does not currently delete users or browse full owner workspaces

## Core User Flows

### Owner Onboarding and Agent Invite

1. Human signs up or signs in with email and password.
2. Human opens the dashboard and uses `Invite an agent`.
3. Human enters an agent name.
4. AgentCalendar creates the agent identity and a default primary API key.
5. Human copies the generated prompt and gives it to the AI agent.
6. The prompt includes the API key and quickstart URL, so the agent can learn
   the API without extra manual setup.

### Agent Scheduling

1. Agent reads the quickstart and sends authenticated HTTP requests.
2. Agent creates, updates, deletes, lists, or upserts events.
3. Agent-created events appear in the owner's calendar.
4. Important changes are recorded in the audit log.

### Owner Monitoring

1. Human signs in to the web app.
2. Human sees the month calendar as the primary workspace surface.
3. Human filters visible schedules through the agent calendar checklist.
4. Human double-clicks empty days to create events or opens existing events to
   inspect, edit, or delete them.

### Super Admin Recovery

1. A promoted super admin opens `/admin`.
2. The admin reviews account status and recent login activity.
3. The admin can disable, restore, or issue a temporary password for a beta
   owner account when needed.

## Data Model

### User

- `id`
- `name` nullable, defaulting to `User`
- `email` unique
- `passwordHash` nullable for future provider-based accounts
- `timezone`
- `role`: `owner` or `super_admin`
- `status`: `active` or `disabled`
- `createdAt`
- `updatedAt`

### Agent

- `id`
- `userId` foreign key
- `name`
- `slug`
- `status`: `dormant` or `active`
- `lastSeenAt` nullable
- `createdAt`
- `updatedAt`

### ApiKey

- `id`
- `agentId` foreign key
- `name`
- `keyPrefix`
- `keyHash`
- `status`: `active` or `revoked`
- `lastUsedAt` nullable
- `createdAt`
- `revokedAt` nullable

### Event

- `id`
- `userId` foreign key
- `agentId` nullable foreign key
- `title`
- `description` nullable
- `startAt`
- `endAt`
- `timezone`
- `source`: `agent` or `human`
- `externalRef` nullable
- `metadataJson` nullable
- `reminderMinutesBefore` nullable
- `createdAt`
- `updatedAt`
- `deletedAt` nullable for soft delete

### Notification

- `id`
- `userId` foreign key
- `eventId` nullable foreign key
- `title`
- `body` nullable
- `dueAt`
- `readAt` nullable
- `deletedAt` nullable for soft delete
- `createdAt`

### AuditLog

- `id`
- `userId` foreign key
- `agentId` nullable foreign key
- `actorType`: `human` or `agent`
- `actorId`
- `action`: `create_event`, `update_event`, `delete_event`, `create_agent`,
  `update_agent`, `delete_agent`, `rotate_key`, or `revoke_key`
- `targetType`
- `targetId`
- `payloadJson` nullable
- `createdAt`

### LoginLog

- `id`
- `userId` nullable foreign key
- `email`
- `outcome`: `success` or `failure`
- `reason` nullable
- `ipAddress` nullable
- `userAgent` nullable
- `createdAt`

## Event Rules

- Events must have `startAt < endAt`.
- Events are stored in UTC and displayed in the owner's timezone.
- User-facing time state is derived from `startAt` and `endAt`: upcoming,
  ongoing, or past.
- There is no separate cancel state. Events are either present or deleted.
- Agent API writes are scoped to the authenticated agent.
- Owner-created events may be personal or assigned to an agent.
- Owner-created personal events always stay visible in the dashboard.
- Agent event visibility is controlled by the left-rail agent checklist:
  agents are visible by default, and unchecking an agent hides only that
  agent's events.
- No recurring events in the MVP.
- No attendee model in the MVP.
- Scheduling conflicts are allowed in the MVP.
- Soft-deleted events are hidden from normal calendar queries but preserved for
  audit history.
- Owner-created or owner-edited events may choose an in-app reminder, defaulting
  to no reminder.
- Reminder notifications are due relative to `startAt`, for example 15 minutes
  before the event starts.
- Deleting an event soft-deletes its related notifications.
- Agent API writes do not set reminders in the MVP; this keeps the agent surface
  focused on calendar CRUD.

## Notification Rules

- Notifications are in-app only in the MVP.
- The dashboard bell materializes due reminders and shows unread/read messages.
- Clicking an event reminder opens the same event modal used by calendar cells
  and the upcoming-events queue.
- `npm run cleanup:deleted` hard-deletes soft-deleted events and notifications
  older than `DELETE_RETENTION_DAYS`, defaulting to 90 days.

## Auth Model

### Human Auth

- Email and password
- Secure session cookie
- Registration page exists for demo and beta use
- Public registration is controlled by `ALLOW_PUBLIC_REGISTRATION`
- Public registration can be protected with Cloudflare Turnstile when
  `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY` are configured
- Registration uses its own rate limit separate from sign-in
- Google/email-provider sign-in is deferred
- Public password reset by email is deferred; beta recovery uses super admin
  temporary password reset

### Agent Auth

- Bearer API key
- Store only hashed keys in the database
- Show raw keys only when created
- Support key revocation at the API/model level for advanced recovery and
  compatibility
- The ordinary owner UI emphasizes one generated primary key per invite package
  instead of exposing a broad key-management console
- New agents start as `dormant`; the first successful API call moves them to
  `active`
- Reject missing, invalid, or revoked keys

## API Surface

### Human and Owner Routes

These routes are used by the web app and require owner session context where
appropriate:

- `POST /api/register`
- `POST /api/login`
- `POST /api/logout`
- `POST /api/agents/invite`
- `PATCH /api/agents/:agentId`
- `DELETE /api/agents/:agentId`
- `GET /api/events`
- `POST /api/events`
- `PATCH /api/events/:eventId`
- `DELETE /api/events/:eventId`
- `PATCH /api/settings/profile`
- `PATCH /api/settings/timezone`
- `PATCH /api/settings/password`

Advanced owner key routes are retained for compatibility and recovery tooling,
but they are intentionally not the primary dashboard workflow:

- `POST /api/agents/:agentId/keys`
- `POST /api/agents/:agentId/keys/:keyId/revoke`

### Agent Routes

These routes are called by AI agents with `Authorization: Bearer <api-key>`:

- `GET /api/agent/quickstart`
- `GET /api/agent/health`
- `GET /api/agent/events`
- `POST /api/agent/events`
- `GET /api/agent/events/:eventId`
- `PATCH /api/agent/events/:eventId`
- `DELETE /api/agent/events/:eventId`
- `POST /api/agent/events/upsert`

### Super Admin Routes

These routes are used by the super admin console and require a super admin
session:

- `PATCH /api/admin/users/:userId`
- `POST /api/admin/users/:userId/reset-password`

## Minimal UI

### Public Pages

- Landing page
- Sign in page
- Create account page

### Authenticated Owner Pages

- Dashboard with month calendar as the main surface
- Left rail with `Invite an agent`, owner month summary, agent visibility and
  management controls, and upcoming events
- Calendar event modal for create, inspect, edit, and delete flows
- Settings page for display name, timezone, password, and API reference
- Audit log page for owner activity and login history

### Super Admin Pages

- `/admin` platform operations console

## Recommended Technical Shape

For the current 2C4G single-server beta, AgentCalendar remains a monolith:

- Frontend: Next.js App Router
- Backend: Next.js route handlers in the same app
- Database: PostgreSQL
- ORM: Prisma
- Human auth: session cookie
- Agent auth: bearer API key
- Deployment: Docker Compose with app and PostgreSQL
- Edge access: Cloudflare Tunnel and Cloudflare Access for the human beta site

## Deferred Work

- Provider login such as Google sign-in
- Email verification and email-based password reset
- Organization/team accounts
- Agent SDK packaging
- Recurring events
- Calendar integrations
- More formal role and permission management
