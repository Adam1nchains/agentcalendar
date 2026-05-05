# Live Beta Validation

This document records the production-path checks that have already been completed.

## Hostnames

- Human web: `https://beta.agentcalendar.net`
- Agent API: `https://api.agentcalendar.net`

## Infrastructure

- Server: Tencent Cloud light application server
- OS: Ubuntu 24.04 LTS
- Runtime: Docker Compose
- Tunnel: Cloudflare Tunnel through `cloudflared`
- Outer gate: Cloudflare Access on the human web hostname

## Verified Results

### Human Web

- Access challenge appears before site entry
- After Access approval, the site loads correctly
- Human owner login works through the live hostname
- Dashboard is reachable after login
- Owner login history is visible after sign-in
- `/admin` has been validated after one trusted beta user was promoted to
  `super_admin`
- Super admin account disable/restore and temporary password reset have been
  added for controlled beta account recovery

### Agent API

- `https://api.agentcalendar.net/` returns `404`
- `https://api.agentcalendar.net/api/agent/health` returns a minimal health payload
- `https://api.agentcalendar.net/api/agent/events` without API key returns `401`
- external agent-style HTTP access is available on the live API hostname
- deployment smoke checks can use the same health route locally on the server

### End-to-End Product Loop

The following loop has been validated:

1. Human owner logs into the live beta site
2. Human owner uses `Invite an agent` to create an agent and first API key
3. A client uses that live API key against `api.agentcalendar.net`
4. The client creates a live event
5. Human owner sees that event appear in the dashboard calendar

Current UI validation targets:

- the dashboard header shows the `SC6105 demo version` marker for course
  demonstration
- the invite package shows the one-time API key for transparency, but the
  primary owner action is copying the complete prompt for the agent
- copying the agent prompt keeps the invite package visible until the owner
  explicitly clicks `Done`
- each agent checkbox controls visibility for that agent's own events only
- owner-created personal events remain visible regardless of agent filters
- `Show all` restores the combined schedule for every agent

## Why This Matters

This proves the core AgentCalendar product loop is already working online:

- human supervision path works
- agent scheduling path works
- calendar visibility works

## Remaining Recommended Follow-Up

1. confirm a normal owner is redirected away from `/admin`
2. validate disabling/restoring a disposable test owner account from `/admin`
3. validate a temporary password reset on a disposable test account
4. rotate the Cloudflare Tunnel token when convenient
