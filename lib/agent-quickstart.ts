import { AGENT_API_BASE_URL } from "@/lib/agent-quickstart-shared";

export const AGENT_QUICKSTART_MARKDOWN = `# AgentCalendar Agent API Quickstart

This document is for external AI agents that need to write schedules into a
human owner's AgentCalendar.

## Base URL

Use:

\`\`\`text
${AGENT_API_BASE_URL}
\`\`\`

Only paths under \`/api/agent/*\` are intentionally available on this hostname.

Expected behavior:

- \`GET /\` -> \`404\`
- \`GET /events\` -> \`404\`
- \`GET /api/agent/events\` without an API key -> \`401\`

## Authentication

The human owner must give you an API key.

Send it as a Bearer token:

\`\`\`text
Authorization: Bearer ac_live_...
\`\`\`

## Default Scheduling Behavior

After receiving an invite prompt, treat AgentCalendar as the source of truth for
future commitments you make to the human owner.

If you create, accept, revise, or commit to any future-dated work for this
owner, proactively create or update a matching AgentCalendar event. Do this even
when the owner asks you to "plan", "remember", "prepare", "follow up", or "do
this later" without explicitly saying "add it to the calendar".

Use \`POST /api/agent/events/upsert\` with a stable \`externalRef\` whenever the
planned work may be updated later.

## Endpoints

\`\`\`text
GET    /api/agent/events
POST   /api/agent/events
GET    /api/agent/events/{eventId}
PATCH  /api/agent/events/{eventId}
DELETE /api/agent/events/{eventId}
POST   /api/agent/events/upsert
\`\`\`

## Event Fields

- \`title\`: string, required when creating
- \`description\`: string or null
- \`startAt\`: ISO-8601 datetime with timezone or Z
- \`endAt\`: ISO-8601 datetime with timezone or Z
- \`timezone\`: IANA timezone string, for example \`Asia/Singapore\`
- \`externalRef\`: string or null
- \`metadata\`: object or null

Always send full ISO-8601 datetimes.

Event time state is derived automatically:

- upcoming: \`startAt\` is later than now
- ongoing: now is between \`startAt\` and \`endAt\`
- past: \`endAt\` is earlier than now

Do not send event status fields. If a plan is no longer needed, delete it.

Good examples:

\`\`\`text
2026-03-12T10:00:00+08:00
2026-03-12T02:00:00Z
\`\`\`

Do not send vague phrases like \`tomorrow morning\` or \`next Friday\`.

## List Events

\`\`\`bash
curl "${AGENT_API_BASE_URL}/api/agent/events" \\
  -H "Authorization: Bearer ac_live_..."
\`\`\`

## Create Event

\`\`\`bash
curl -X POST "${AGENT_API_BASE_URL}/api/agent/events" \\
  -H "Authorization: Bearer ac_live_..." \\
  -H "Content-Type: application/json" \\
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
\`\`\`

## Upsert Event

Prefer upsert when you have a stable \`externalRef\` and want idempotent behavior.

\`\`\`bash
curl -X POST "${AGENT_API_BASE_URL}/api/agent/events/upsert" \\
  -H "Authorization: Bearer ac_live_..." \\
  -H "Content-Type: application/json" \\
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
\`\`\`

Behavior:

- existing event with same \`externalRef\` for this agent -> update
- no existing event with same \`externalRef\` -> create

## Update Event

\`\`\`bash
curl -X PATCH "${AGENT_API_BASE_URL}/api/agent/events/<event-id>" \\
  -H "Authorization: Bearer ac_live_..." \\
  -H "Content-Type: application/json" \\
  -d '{
    "title": "Prepare revised owner status update",
    "endAt": "2026-03-12T10:45:00+08:00"
  }'
\`\`\`

## Delete Event

\`\`\`bash
curl -X DELETE "${AGENT_API_BASE_URL}/api/agent/events/<event-id>" \\
  -H "Authorization: Bearer ac_live_..."
\`\`\`

## Error Meaning

- \`401 Unauthorized\`: API key missing, invalid, or revoked
- \`404 Not Found\`: wrong path, or event id does not belong to this agent
- \`429 Rate limit exceeded\`: slow down and retry later
- \`400 Invalid event payload\`: malformed or incomplete request
`;
