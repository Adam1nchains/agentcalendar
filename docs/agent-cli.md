# Agent CLI

This CLI is an internal development and testing tool.

It is only appropriate for environments that already have a local copy of this
repository.

Do not give this document to arbitrary remote agents as their primary onboarding
path. For external agents, use the live quickstart endpoint at
`https://api.agentcalendar.net/api/agent/quickstart` or the HTTP API guide in
[Agent API Quickstart](agent-api-quickstart.md).

## Command Shape

```bash
agentcalendar events list [--from ISO] [--to ISO] [--json]
agentcalendar events get <event-id> [--json]
agentcalendar events create --title TEXT --start ISO --end ISO [options]
agentcalendar events update <event-id> [options]
agentcalendar events delete <event-id> [--json]
```

## Global Inputs

Use either flags or environment variables:

- `--base-url` or `AGENTCALENDAR_BASE_URL`
- `--api-key` or `AGENTCALENDAR_API_KEY`

Defaults:

- `AGENTCALENDAR_BASE_URL=http://localhost:3000`

## Examples

```bash
export AGENTCALENDAR_BASE_URL=http://localhost:3000
export AGENTCALENDAR_API_KEY=ac_live_xxx

agentcalendar events list

agentcalendar events create \
  --title "Prepare investor memo" \
  --start "2026-03-12T09:30:00+08:00" \
  --end "2026-03-12T10:30:00+08:00" \
  --timezone "Asia/Singapore" \
  --description "Draft the memo before owner review" \
  --external-ref "memo-2026-03-12" \
  --metadata '{"priority":"high","source":"openclaw"}'

agentcalendar events update evt_123 \
  --title "Prepare revised investor memo" \
  --end "2026-03-12T11:00:00+08:00"

agentcalendar events delete evt_123
```

## JSON Modes

For machine-friendly use, add `--json`:

```bash
agentcalendar events list --json
agentcalendar events get evt_123 --json
```

## Stdin Mode

Create or update commands can read the full JSON body from stdin:

```bash
cat event.json | agentcalendar events create --stdin
cat patch.json | agentcalendar events update evt_123 --stdin
```

Example `event.json`:

```json
{
  "title": "Prepare investor memo",
  "startAt": "2026-03-12T09:30:00+08:00",
  "endAt": "2026-03-12T10:30:00+08:00",
  "timezone": "Asia/Singapore",
  "description": "Draft the memo before owner review",
  "externalRef": "memo-2026-03-12",
  "metadata": {
    "priority": "high",
    "source": "openclaw"
  }
}
```

## Metadata File

You can also load metadata from a file:

```bash
agentcalendar events create \
  --title "Sync notes" \
  --start "2026-03-12T13:00:00+08:00" \
  --end "2026-03-12T13:30:00+08:00" \
  --metadata-file ./metadata.json
```

## Exit Behavior

- Success: exit code `0`
- Failure: exit code `1`
- Errors print to `stderr`
- `--json` makes stdout machine-friendly for agents and scripts
