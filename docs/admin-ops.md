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

## What Super Admin Can See

The first version of `/admin` shows:

- total users
- total agents
- total non-deleted events
- total active API keys
- recent users with role, timezone, and basic counts
- recent platform-wide login records

It does not yet allow destructive account actions. This is deliberate: visibility
comes first, mutation tools can be added later when the operational workflow is
clearer.

## Promote an Existing User

After the beta deployment finishes and migrations have run, promote one existing
closed-beta owner account from the server:

```bash
cd ~/apps/agentcalendar
docker compose run --rm app npm run admin:promote -- beta-user@example.com
```

Replace `beta-user@example.com` with the actual owner email.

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

Super admin currently means platform visibility, not broad mutation power.

Deferred until later:

- creating/deleting users from the admin console
- resetting passwords
- disabling accounts
- viewing full user workspaces as an operator
- exporting platform-wide audit data

These powers should be added carefully because they change the trust model.
