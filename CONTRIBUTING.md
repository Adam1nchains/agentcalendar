# Contributing to AgentCalendar

AgentCalendar is in closed beta. Keep changes small, reviewable, and safe to deploy.

## Working Model

- `main` is the live beta branch.
- Pushes to `main` automatically deploy `https://beta.agentcalendar.net` and the live API service.
- Do not use `main` as scratch space.
- Prefer short-lived feature branches and pull requests.

## Before You Start

1. Pull the latest `main`.
2. Pick one focused task from `docs/todo-list.md` or an assigned issue.
3. Create a branch with a clear name, for example:

```bash
git checkout main
git pull origin main
git checkout -b feature/calendar-density
```

Use a short prefix that matches the work:

- `feature/...` for product features
- `fix/...` for bug fixes
- `docs/...` for documentation-only work
- `refactor/...` for behavior-preserving code cleanup

## Creating Issues

Use the GitHub issue forms when opening work for collaborators:

- `Feature task` for product or platform work
- `Bug report` for reproducible problems
- `UI polish` for visual hierarchy, interaction clarity, or responsive behavior

Write the expected outcome and acceptance criteria before implementation starts.
This keeps issues assignable without extra chat context.

## Local Setup

Requirements:

- Node.js `20.11+`
- npm `10+`
- Docker and Docker Compose

Typical local boot:

```bash
npm install
cp .env.example .env
docker compose up -d db
npm run prisma:generate
npm run prisma:deploy
npm run demo:seed
npm run dev
```

For local demo acceptance, use:

```bash
npm run demo:run
```

## What To Test

Choose the lightest useful validation for the change.

For docs-only changes:

- no automated test is required
- proofread links and commands

For UI-only changes:

```bash
npm run lint
npm run build
```

For API, auth, database, agent key, event validation, or rate-limit changes:

```bash
npm run lint
npm test
npm run build
```

Also manually test the changed flow in the browser or with HTTP requests when the change affects behavior.

## Documentation Rule

If a change affects product behavior, deployment, security, testing, or contributor workflow, update the relevant document in `docs/`.

Common targets:

- `docs/todo-list.md` for prioritized work status
- `docs/optimization-roadmap.md` for product/code-quality roadmap changes
- `docs/system-model.md` for roles, permissions, and data relationships
- `docs/testing.md` for test strategy
- `docs/github-actions-deploy.md` for deployment workflow
- `docs/agent-api-quickstart.md` for external agent API usage

## Pull Request Expectations

A good pull request should:

- solve one clear problem
- explain user-visible changes and deployment impact
- list validation performed
- call out screenshots for UI changes when useful
- avoid mixing unrelated refactors with product behavior changes

## Deployment Awareness

Merging into `main` triggers beta deployment through GitHub Actions. Before merging, confirm the change is safe for the live closed-beta site.

After a merge to `main`, check:

- GitHub Actions deploy result
- `https://beta.agentcalendar.net`
- `https://api.agentcalendar.net/api/agent/health`

## Secrets and Safety

Never commit:

- `.env`
- private keys
- API keys
- Cloudflare tokens
- Tencent Cloud credentials
- production database dumps

If a secret is exposed, rotate it. Do not keep using an exposed secret.

## When Unsure

Prefer a smaller PR, describe the uncertainty, and ask for review before widening scope.
