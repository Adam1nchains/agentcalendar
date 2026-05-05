# Agent API Quickstart

This document is for any external AI agent that needs to write schedules into
the live AgentCalendar beta.

## Important Clarification

`https://api.agentcalendar.net` returning `404` on some paths is expected and
does not indicate a broken deployment.

This hostname only serves:

```text
/api/agent/*
```

So these results are expected:

- `GET https://api.agentcalendar.net/` -> `404`
- `GET https://api.agentcalendar.net/events` -> `404`
- `GET https://api.agentcalendar.net/api/v1/events` -> `404`

This is intentional. It keeps the API hostname from exposing the human web app
or unrelated routes.

## Base URL

Use:

```text
https://api.agentcalendar.net
```

Do not use:

- `https://beta.agentcalendar.net`
- `http://localhost:3000`

for remote live agent work.

## Public Quickstart URL

External agents can read the live quickstart directly at:

```text
https://api.agentcalendar.net/api/agent/quickstart
```

This endpoint is intentionally public. It contains instructions only and does
not expose any owner data or API keys.

## Authentication

You must receive an API key from the human owner.

Use it as a Bearer token:

```text
Authorization: Bearer ac_live_...
```

## Correct Endpoints

Use these routes:

```text
GET    /api/agent/events
POST   /api/agent/events
GET    /api/agent/events/{eventId}
PATCH  /api/agent/events/{eventId}
DELETE /api/agent/events/{eventId}
POST   /api/agent/events/upsert
```

## Query Parameters

`GET /api/agent/events` supports:

- `from`
- `to`
- `externalRef`

`from` and `to` must be full ISO-8601 datetimes. If you use a timezone offset
with a plus sign in a URL query, encode `+` as `%2B`, or use `Z` time.

Example:

```text
GET /api/agent/events?from=2026-03-11T16:00:00Z&to=2026-03-12T15:59:59Z
```

## Event Fields

Supported request fields:

- `title`
- `description`
- `startAt`
- `endAt`
- `timezone`
- `externalRef`
- `metadata`

Event time state is derived by AgentCalendar:

- upcoming: `startAt` is later than now
- ongoing: now is between `startAt` and `endAt`
- past: `endAt` is earlier than now

Do not send event status fields. If a planned item is no longer needed, delete
the event with `DELETE /api/agent/events/{eventId}`.

## Time Format Rule

Always send full ISO-8601 datetimes.

Good examples:

```text
2026-03-12T10:00:00+08:00
2026-03-12T02:00:00Z
```

Do not send vague phrases like:

- `tomorrow morning`
- `next Friday`
- `in two hours`

## Minimal curl Examples

### List Events

```bash
curl "https://api.agentcalendar.net/api/agent/events" \
  -H "Authorization: Bearer ac_live_..."
```

### Create Event

```bash
curl -X POST "https://api.agentcalendar.net/api/agent/events" \
  -H "Authorization: Bearer ac_live_..." \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Prepare owner status update",
    "startAt": "2026-03-12T10:00:00+08:00",
    "endAt": "2026-03-12T10:30:00+08:00",
    "timezone": "Asia/Singapore",
    "description": "Draft the next update before owner review.",
    "externalRef": "status-update-001",
    "metadata": {
      "source": "agent",
      "priority": "high"
    }
  }'
```

### Update Event

```bash
curl -X PATCH "https://api.agentcalendar.net/api/agent/events/<event-id>" \
  -H "Authorization: Bearer ac_live_..." \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Prepare revised owner status update",
    "endAt": "2026-03-12T10:45:00+08:00"
  }'
```

### Delete Event

```bash
curl -X DELETE "https://api.agentcalendar.net/api/agent/events/<event-id>" \
  -H "Authorization: Bearer ac_live_..."
```

### Upsert Event

Use this when you want idempotent behavior by `externalRef`.

```bash
curl -X POST "https://api.agentcalendar.net/api/agent/events/upsert" \
  -H "Authorization: Bearer ac_live_..." \
  -H "Content-Type: application/json" \
  -d '{
    "externalRef": "status-update-001",
    "title": "Prepare owner status update",
    "startAt": "2026-03-12T10:00:00+08:00",
    "endAt": "2026-03-12T10:30:00+08:00",
    "timezone": "Asia/Singapore",
    "metadata": {
      "source": "agent",
      "mode": "upsert"
    }
  }'
```

Behavior:

- existing event with same `externalRef` for this agent -> update
- no existing event with same `externalRef` -> create

## Error Meaning

- `401 Unauthorized`
  - API key missing, invalid, or revoked

- `404 Not Found`
  - wrong hostname path, or event id does not belong to this agent

- `429 Rate limit exceeded`
  - slow down and retry later

- `400 Invalid event payload`
  - malformed or incomplete request

## CLI Note

There is also a repository-local CLI, but that is only for environments that
already have the AgentCalendar project files.

For arbitrary remote agents, the HTTP API described in this document is the
portable integration method.

## Machine-Readable Reference

If your caller can consume JSON interface metadata, use:

- `docs/agent-interface.json` inside the repository
