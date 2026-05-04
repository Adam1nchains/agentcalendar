export const AGENT_API_BASE_URL = "https://api.agentcalendar.net";
export const AGENT_QUICKSTART_PATH = "/api/agent/quickstart";
export const AGENT_QUICKSTART_URL = `${AGENT_API_BASE_URL}${AGENT_QUICKSTART_PATH}`;

export function buildAgentSetupPrompt(options: {
  agentName: string;
  apiKey?: string;
  timezone?: string;
}) {
  const apiKey = options.apiKey ?? "PASTE_API_KEY_HERE";
  const timezone = options.timezone ?? "Asia/Singapore";

  return `You are ${options.agentName}. Connect to AgentCalendar and manage your schedule through the HTTP API.

Read this quickstart first:
${AGENT_QUICKSTART_URL}

Use this Base URL:
${AGENT_API_BASE_URL}

Use this API key as a Bearer token:
${apiKey}

Use timezone:
${timezone}

Important rules:
- Treat AgentCalendar as your source of truth for future commitments to this owner.
- Whenever you create, accept, revise, or commit to future-dated work for this owner, proactively create or update a matching AgentCalendar event, even if the owner does not explicitly say "add it to the calendar".
- Only call paths under /api/agent/*
- Use full ISO-8601 datetimes with timezone or Z
- Prefer POST /api/agent/events/upsert with a stable externalRef when updating planned work
- After creating or updating events, verify with GET /api/agent/events
- Do not use beta.agentcalendar.net or localhost for live remote work`;
}
