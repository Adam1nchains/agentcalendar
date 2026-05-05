# Admin Operations

This document records the first minimal platform-admin model for AgentCalendar.

## Roles

AgentCalendar currently has two user roles:

- `owner`: normal human owner account. This is the default for all existing and
  newly created users.
- `super_admin`: platform operator account. This can access the platform admin
  console at `/admin`.

The model is intentionally small. It is not a full enterprise permission system.
For the closed beta, this is enough to separate ordinary owner workspaces from
platform-level operational visibility.

## What Super Admin Can See and Do

The `/admin` console shows:

- total users
- total agents
- total non-deleted events
- total active API keys
- recent users with role, account status, timezone, and basic counts
- recent platform-wide login records

The first mutation tools are intentionally limited:

- disable or restore an owner account
- reset an owner password and reveal a one-time temporary password

Admins cannot disable or reset their own admin account from this screen. This
keeps the small-team safety model simple and avoids accidental admin lockout.

## Promote an Existing User

After the beta deployment finishes and migrations have run, promote one existing
closed-beta owner account from the server:

```bash
cd /root/apps/agentcalendar/current
COMPOSE_PROJECT_NAME=agentcalendar docker compose run --rm --no-deps app npm run admin:promote -- beta-user@example.com
```

Replace `beta-user@example.com` with the actual owner email.

The explicit `COMPOSE_PROJECT_NAME=agentcalendar` matters when running from the
`current` symlink. Without it, Docker Compose may create a separate project name
such as `current` and try to start a second database container on the same port.

Expected output:

```json
{
  "user": {
    "id": "...",
    "email": "beta-user@example.com",
    "role": "super_admin"
  }
}
```

Then sign in as that user and open:

```text
https://beta.agentcalendar.net/admin
```

A non-admin owner who tries to open `/admin` is redirected back to `/dashboard`.

## Current Boundary

Super admin currently means platform visibility plus narrow account-recovery
power. It is still not a full enterprise RBAC system.

Deferred until later:

- creating/deleting users from the admin console
- viewing full user workspaces as an operator
- exporting platform-wide audit data
- multi-admin approval for destructive actions

These powers should be added carefully because they change the trust model.

## Disabled Accounts

Disabled users cannot sign in. The login attempt is recorded in `LoginLog` with
the `account_disabled` reason so admins can distinguish disabled-account access
from ordinary password failures.

## Password Reset

Password reset currently produces a temporary password in the admin UI. The
administrator must copy it immediately and send it to the account owner through
an agreed secure channel.

This is a beta recovery tool, not the long-term public-account reset flow. A
future mature implementation should use verified email-based password reset.

## Deleted Record Cleanup

Events and reminder notifications are soft-deleted first so ordinary dashboard
queries can hide them while the audit trail still explains what happened. To
prevent old deleted rows from growing forever, run the cleanup command on the
server when needed:

```bash
cd /root/apps/agentcalendar/current
COMPOSE_PROJECT_NAME=agentcalendar docker compose run --rm --no-deps app npm run cleanup:deleted
```

By default, the command hard-deletes soft-deleted events and notifications older
than 90 days. Override the retention window if needed:

```bash
DELETE_RETENTION_DAYS=30 COMPOSE_PROJECT_NAME=agentcalendar docker compose run --rm --no-deps app npm run cleanup:deleted
```
