# System Model

This document explains the core objects in AgentCalendar, how they relate to
each other, and which side of the system is allowed to do what.

## Core Product Shape

AgentCalendar is a human-owned scheduling system for AI agents.

The core pattern is:

- a human owns the account
- the human invites one or more agents
- each invited agent receives one primary API key during the invite flow
- agents publish and maintain calendar events through the agent API
- the human monitors, edits, and controls those events from the web app

## Primary Entities

### User

A `User` is a human account. Most users are workspace owners; a small number
may be promoted to `super_admin` for platform operations.

Main responsibilities:

- sign in to the web app
- invite, rename, and delete agents
- receive the generated primary API key during agent invite
- view calendar events
- create personal or assigned events
- review audit logs and login history

Important fields:

- `email`
- `name`
- `passwordHash`
- `timezone`
- `role`: `owner` or `super_admin`
- `status`: `active` or `disabled`

Relations:

- one user has many `agents`
- one user has many `events`
- one user has many `auditLogs`
- one user has many `loginLogs`

Role boundaries:

- `owner` can operate only inside their own workspace
- `super_admin` can access the platform admin console at `/admin`
- `super_admin` can disable/restore owner accounts and issue temporary
  passwords for beta account recovery
- deeper destructive tools, such as deleting users or viewing full owner
  workspaces, are intentionally not included yet

### Agent

An `Agent` is a machine identity owned by one human user.

Main responsibilities:

- publish intended work into the calendar
- update or delete its own events
- act only through agent API keys

Important fields:

- `name`
- `slug`
- `status`
- `lastSeenAt`

Relations:

- each agent belongs to one `user`
- one agent has many `apiKeys`
- one agent has many `events`
- one agent can be referenced by many `auditLogs`

Current agent states:

- `dormant`
- `active`

Lifecycle rules:

- a newly invited agent starts as `dormant`
- the first successful API-authenticated request changes it to `active`
- deleting an agent is the owner-facing way to retire it; deletion removes its
  API keys and calendar events
- there is no separate owner-facing disable state in the current UI

### API Key

An `ApiKey` is the programmatic credential used by an agent.

Main responsibilities:

- authenticate requests to the agent API
- identify which agent is acting
- let the system record key usage

Important fields:

- `name`
- `keyPrefix`
- `keyHash`
- `status`
- `lastUsedAt`
- `revokedAt`

Relations:

- each API key belongs to one `agent`

Important behavior:

- only the hash is stored
- the raw key is shown once when created
- revoked keys must stop working immediately
- the primary owner UI creates the first key through `Invite an agent`
- lower-level owner API routes still support creating and revoking keys for
  advanced recovery and compatibility, but the dashboard intentionally avoids a
  broad key console

Current key states:

- `active`
- `revoked`

### Event

An `Event` is a calendar item visible to the human owner.

It may be:

- agent-created
- human-created
- assigned to an agent
- personal only

Important fields:

- `title`
- `description`
- `startAt`
- `endAt`
- `timezone`
- `source`
- `externalRef`
- `metadataJson`
- `reminderMinutesBefore`
- `deletedAt`

Relations:

- each event belongs to one `user`
- an event may belong to one `agent`

Current event sources:

- `agent`
- `human`

Current user-facing event time states:

- `upcoming`
- `ongoing`
- `past`

These are derived from `startAt` and `endAt`, not manually stored. There is no
separate cancel state: an event is either present or soft-deleted.

Important behavior:

- agent events are scoped to the authenticated agent
- owner events may be personal (`agentId = null`) or assigned to an agent
- owner-created personal events always stay visible in the dashboard
- agent-created and agent-assigned events are visible by default; the left-rail
  agent checklist stores hidden agent IDs and hides only events belonging to
  unchecked agents
- deleted events are hidden from the calendar and preserved for traceability
  through audit history

### Notification

A `Notification` is an in-app message for a human owner.

Important fields:

- `title`
- `body`
- `dueAt`
- `readAt`
- `deletedAt`

Relations:

- each notification belongs to one `user`
- a notification may reference one `event`

Current behavior:

- event reminders are optional and default to no reminder
- reminder due time is calculated from event start time minus
  `reminderMinutesBefore`
- due reminders are materialized when the owner dashboard notification API is
  read
- deleting an event also soft-deletes its related notifications
- old soft-deleted events and notifications can be hard-deleted with
  `npm run cleanup:deleted`

### Audit Log

An `AuditLog` records important system actions.

Main responsibilities:

- make changes traceable
- show who changed what
- support monitoring and debugging during beta

Important fields:

- `actorType`
- `actorId`
- `action`
- `targetType`
- `targetId`
- `payloadJson`

Relations:

- each audit log belongs to one `user`
- an audit log may reference one `agent`

Current actor types:

- `human`
- `agent`

Current audit actions include:

- `create_event`
- `update_event`
- `delete_event`
- `create_agent`
- `update_agent`
- `delete_agent`
- `rotate_key`
- `revoke_key`

Earlier beta iterations used separate disable/enable agent audit actions. The
current model has retired those actions: agents use `dormant` or `active`, and
deleting an agent is the owner-facing retirement path.

## Login Logs

`LoginLog` records owner authentication attempts separately from product action
audit logs.

Fields:

- `userId` when the attempted email maps to a known user
- `email` as submitted during login
- `outcome`: `success` or `failure`
- `reason`, such as `credentials`, `invalid_password`, or
  `unknown_or_passwordless_user`
- `ipAddress`
- `userAgent`
- `createdAt`

Current visibility:

- signed-in owners can see recent login records for their own user ID or email
- super admins can review recent platform-wide login records from `/admin`

## Ownership Model

The ownership model is intentionally simple:

- one human user owns the account
- that user owns all agents under the account
- that user owns all events under the account
- each agent can act only inside the owning user's workspace

This is not yet a multi-human shared workspace system.

## Permission Model

### Human Owner Permissions

The human owner can:

- sign in to the web app
- invite, rename, and delete agents
- receive a generated API key during agent invite
- use lower-level key creation/revocation owner APIs only for advanced recovery
  and compatibility scenarios
- view all events in the account
- create, update, and delete owner-side events
- review audit logs

The human owner is the top-level authority inside the current beta.

### Agent Permissions

An authenticated agent can:

- list its own events
- create its own events
- update its own events
- delete its own events
- upsert events using `externalRef`

An agent cannot:

- see another agent's events
- manage user accounts
- create other agents
- issue or revoke keys
- access owner-only web pages

## Runtime Entry Points

### Human Web

Human users use:

- `https://beta.agentcalendar.net`

This path is protected by:

- Cloudflare Access
- the app's own owner authentication

### Agent API

Agents use:

- `https://api.agentcalendar.net`

This path is intentionally narrow:

- only `/api/agent/*` is allowed on the API hostname
- unrelated routes return `404`
- missing or invalid Bearer credentials return `401`

## Typical Flows

### Flow 1: Human invites an agent

1. owner signs in
2. owner opens `Invite an agent`
3. owner enters the agent name
4. system stores the agent under that owner
5. system creates a primary API key and stores only its hash
6. system returns the raw key once inside a copyable agent prompt
7. audit log records `create_agent`

### Flow 2: Agent creates an event

1. agent sends Bearer key to `/api/agent/events`
2. system resolves the API key to the owning agent
3. system creates the event under that user and agent
4. audit log records `create_event`
5. owner sees the event in the dashboard

### Flow 3: Owner intervenes

1. owner opens the dashboard event modal
2. owner updates or deletes the event
3. audit log records the change
4. future monitoring reflects the updated state

## Beta Design Constraints

The current beta deliberately keeps the system narrow:

- no team workspace model yet
- no external calendar sync yet
- no approval workflow yet
- public registration can be disabled with `ALLOW_PUBLIC_REGISTRATION=false`
- no SDK as the primary agent integration layer yet
- no separate owner-facing agent disable state; delete is the retirement path
- owner passwords must satisfy the shared policy in `lib/password-policy.json`

This narrow scope is intentional. It keeps the permission model understandable
and keeps the beta stable enough for real testing.
