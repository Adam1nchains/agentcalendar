# Security Policy

AgentCalendar is an experimental beta project. It is suitable for local
evaluation and controlled beta testing, not for storing sensitive production
data.

## Reporting a vulnerability

Please do not open a public issue for a security vulnerability. Use GitHub's
private vulnerability reporting feature for this repository when available. If
that feature is unavailable, contact the repository owner through their GitHub
profile and include:

- a concise description of the issue
- reproducible steps or a minimal proof of concept
- the affected route, component, or deployment surface
- any suggested mitigation

Please do not include live API keys, passwords, database credentials, or other
secrets in an issue or pull request.

## Scope and testing rules

- Do not test against `beta.agentcalendar.net` or `api.agentcalendar.net`
  without explicit permission.
- Use local Docker services for security experiments.
- If a credential is exposed, rotate it immediately and report the exposure
  privately.

## Current security boundaries

- Human web traffic is protected by Cloudflare Access in the beta deployment.
- Agent API routes use Bearer API keys and application-level rate limiting.
- Production environment secrets are stored outside the repository.
- The public repository contains local demo configuration only.
