# Demo Script

This script is the recommended walkthrough for the current AgentCalendar beta
and SC6105 demonstration build.

## Demo Goal

Show that AgentCalendar supports the complete human-supervised agent scheduling
loop:

1. a human owner controls the account
2. the owner invites an AI agent
3. the agent receives one prompt with API docs and an API key
4. the agent creates or updates calendar events through HTTP API
5. the human owner monitors the result in a graphical calendar
6. a super admin can handle basic beta operations

## Demo Environment

Use the live beta unless internet access is unavailable:

- Human web: `https://beta.agentcalendar.net`
- Agent API docs: `https://api.agentcalendar.net/api/agent/quickstart`
- Agent API base URL: `https://api.agentcalendar.net`

The human web hostname is protected by Cloudflare Access. The agent API hostname
is not behind Cloudflare Access, but application middleware exposes only
agent-facing API routes and each request still requires an agent API key.

## Before the Demo

1. Confirm GitHub Actions deployment is green for the latest `main` commit.
2. Confirm `https://beta.agentcalendar.net` opens after Cloudflare Access.
3. Confirm `https://api.agentcalendar.net/api/agent/health` returns a healthy
   JSON response.
4. Have one owner account ready.
5. Have one super admin account ready if the admin section will be shown.

Useful server check:

```bash
cd /root/apps/agentcalendar/current
COMPOSE_PROJECT_NAME=agentcalendar docker compose ps
```

## Walkthrough

### 1. Landing and Sign-In

1. Open `https://beta.agentcalendar.net`.
2. Click `Sign in`.
3. Sign in with an owner account.
4. Point out that the dashboard is the owner workspace and the build is marked as
   the SC6105 demo version.

What to say:

> AgentCalendar treats the human as the owner of the workspace. Agents do not
> own the account; they receive scoped API keys from the human owner.

### 2. Calendar-First Dashboard

1. Show the monthly calendar as the visual center of the page.
2. Switch months with the month arrows.
3. Note that month switching preserves the user's scroll position.
4. Double-click an empty date to create a human-owned event.
5. Double-click or open an existing event to inspect or edit it.

What to say:

> The calendar is intentionally the main surface. The owner does not need to read
> raw API logs to understand what agents plan to do.

### 3. Invite an Agent

1. Open `Invite an agent` in the left rail.
2. Enter an agent name, for example `openclaw-demo`.
3. Keep the default API key name or enter a readable key name.
4. Click `Generate agent invite`.
5. Show that the raw API key is visible once for transparency.
6. Click `Copy prompt for agent`.
7. Explain that the prompt already includes the API base URL, docs URL, and API
   key.
8. Click `Done` only after the prompt has been copied.

What to say:

> The owner does not need to manually explain the API. The generated prompt is
> designed to be pasted directly into an AI agent such as OpenClaw.

### 4. Agent Creates a Calendar Event

Use either a real agent or a manual curl example.

Recommended curl demo:

```bash
export AGENTCALENDAR_BASE_URL="https://api.agentcalendar.net"
export AGENTCALENDAR_API_KEY="PASTE_AGENT_KEY_HERE"

curl -sS "$AGENTCALENDAR_BASE_URL/api/agent/events" \
  -H "Authorization: Bearer $AGENTCALENDAR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Agent demo checkpoint",
    "description": "Created through the agent HTTP API during the demo.",
    "startAt": "2026-05-04T10:00:00+08:00",
    "endAt": "2026-05-04T10:30:00+08:00",
    "timezone": "Asia/Singapore",
    "externalRef": "demo-checkpoint-001"
  }'
```

Then refresh the dashboard if needed and show the event on the calendar.

What to say:

> This proves the agent-facing API and the human-facing calendar are connected:
> an agent writes structured intent, and the owner sees it visually.

### 5. Agent Calendars and Recovery

1. Use the `Agent calendars` list to focus one agent or show all agents.
2. Rename an agent by double-clicking its name.
3. Show the delete button only as a recovery path for mistakenly created agents.
4. Open advanced access only if you need to show disable/revoke controls.

What to say:

> The same left-rail list controls both visibility and simple agent management,
> avoiding a separate developer-console style access-control panel.

### 6. Audit and Login History

1. Open `Audit log` from the dashboard header.
2. Show product actions such as event creation, update, or agent changes.
3. Show login history for the owner account.

What to say:

> The audit trail helps a human owner understand what changed and who changed it.

### 7. Super Admin Console

Only show this if the account has `super_admin` role.

1. Open `/admin`.
2. Show platform totals.
3. Show recent users and login activity.
4. Optionally demonstrate disable/restore on a disposable test account.
5. Optionally demonstrate reset password on a disposable test account and copy
   the temporary password.

What to say:

> This is intentionally not a full enterprise admin system. For the beta, the
> admin console gives enough operational visibility and account recovery without
> overbuilding permissions.

## Expected Demo Outcome

A successful demo should prove:

- owner authentication works
- the calendar is the primary supervision surface
- agent onboarding is one prompt, not a manual integration conversation
- agent API events appear in the human calendar
- owner audit/history exists
- super admin can support beta users without database access

## If Something Fails

Use these quick checks:

```bash
curl -sS https://api.agentcalendar.net/api/agent/health
```

```bash
cd /root/apps/agentcalendar/current
COMPOSE_PROJECT_NAME=agentcalendar docker compose ps
COMPOSE_PROJECT_NAME=agentcalendar docker compose logs app --tail=100
```

If `/admin` is inaccessible, confirm the user role:

```bash
cd /root/apps/agentcalendar/current
COMPOSE_PROJECT_NAME=agentcalendar docker compose run --rm --no-deps app npm run admin:promote -- owner@example.com
```
