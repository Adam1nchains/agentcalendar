# Testing Framework

AgentCalendar uses a lightweight automated testing baseline to support the
Design and Testing phase without adding heavy infrastructure too early.

Every push to `main` and every pull request runs the same quality gates through
GitHub Actions: ESLint, Vitest, and the production build.

## Test Runner

- Runner: Vitest
- Environment: Node.js
- Test files: `tests/**/*.test.ts`
- Command: `npm test`

The current test suite focuses on stable application logic that does not require
a live database or browser session. This keeps the tests fast enough to run
before commits and before beta deployment.

## Current Coverage

### Password Policy

File: `tests/unit/password-policy.test.ts`

Verifies that:

- compliant owner passwords pass the shared password policy
- missing complexity requirements are reported
- passwords containing the email local part are rejected
- the policy summary remains available for UI and documentation use

### Agent Handoff Prompt

File: `tests/unit/agent-quickstart-shared.test.ts`

Verifies that:

- generated agent setup prompts point to the live API base URL
- prompts include the public quickstart URL
- prompts include the supplied API key when available
- prompts instruct agents to proactively sync future owner commitments into
  AgentCalendar, even when the owner does not explicitly request calendar sync
- prompts discourage agents from using `localhost` or the human beta hostname

### Agent API Keys

File: `tests/unit/agents.test.ts`

Verifies that:

- generated agent API keys use the expected `ac_live_` prefix
- generated keys include the expected random secret length
- API keys are hashed with a stable SHA-256 digest before storage
- only a short key prefix is exposed for owner-facing identification

### Account Access Configuration

File: `tests/unit/config.test.ts`

Verifies that:

- public registration remains available unless explicitly disabled
- invalid login rate-limit environment values fall back to safe defaults

### Login Policy

File: `tests/unit/login-policy.test.ts`

Verifies that:

- unknown and passwordless users receive the same login failure reason
- disabled users are rejected before password verification
- active users with a password hash can continue to password verification

### Event Validation

File: `tests/unit/events.test.ts`

Verifies that:

- valid agent event payloads are accepted
- event datetimes must use ISO-8601 values with timezone offsets
- event end time must be after start time
- human owner-created events follow the same date-range rule as agent-created
  events
- partial updates remain flexible but still validate date range when both dates
  are supplied
- agent event list query parameters are validated before routes build Prisma
  date filters, so malformed `from`/`to` values return a controlled `400`

### Rate Limiting

File: `tests/unit/rate-limit.test.ts`

Verifies that:

- requests are allowed up to the configured limit
- excess requests are blocked
- client buckets reset after the configured window
- standard rate-limit response headers are generated

### Health Payload

File: `tests/unit/health.test.ts`

Verifies that:

- passing dependency checks produce an `ok` service payload
- failed database checks produce a `degraded` payload
- the response shape remains minimal and safe for deployment smoke checks

## Lint Validation

`npm run lint` uses ESLint with the Next.js and TypeScript rulesets. It is a
non-interactive check suitable for local development and CI.

## Build Validation

`npm run build` remains the production build check. It verifies that:

- TypeScript types are valid
- the Next.js app compiles
- route generation succeeds
- the app can be packaged for the Docker deployment path

## Recommended Local Check

Before pushing application changes, run:

```bash
npm run lint
npm test
npm run build
```

## Current Scope Limits

The current test framework is intentionally small. It does not yet include:

- database integration tests
- browser-based end-to-end tests
- visual regression tests
- load tests

Those can be added later if beta usage shows that the extra maintenance cost is
worth it.
