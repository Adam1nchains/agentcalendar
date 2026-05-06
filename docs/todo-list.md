# TODO List

This document tracks the highest-value unfinished work for AgentCalendar.

## Current Stabilization Snapshot

The current beta baseline is stable enough for SC6105 demonstration, small
closed-beta testing, and collaborator onboarding. The following product loops
are implemented and should be preserved during the next round of work:

- owner sign-in and self-service account creation
- graphical monthly calendar with owner-created and agent-created events
- one-step `Invite an agent` handoff with API key and agent-readable prompt
- agent HTTP API for event create/list/update/delete/upsert
- owner audit log and login history
- merged `Agents` panel for filtering, renaming, deleting, and inspecting
  agent details
- minimal `super_admin` console for platform totals, account disable/restore,
  temporary password reset, and login activity review
- lightweight owner `Settings` page for account overview, timezone preference,
  password update, activity links, and Agent API reference
- GitHub Actions beta deployment with release directories, shared `.env`, fixed
  `COMPOSE_PROJECT_NAME=agentcalendar`, and a health-check gate

Current priority is consolidation: keep the beta understandable, demonstrable,
and easy for collaborators to extend. Avoid adding large new feature surfaces
until real tester feedback identifies a clear need.

Useful stabilization documents:

- `README.md`: project status, local boot, and deployment shape
- `docs/architecture.md`: repository map, feature module ownership, data
  boundaries, permission boundaries, and validation map
- `docs/demo-script.md`: recommended demo walkthrough
- `docs/admin-ops.md`: super admin operations
- `docs/account-security.md`: account security baseline
- `docs/github-actions-deploy.md`: beta deployment flow
- `docs/collaboration-rules.md`: team workflow

Current governance baseline:

- project organization is now checked against nine lightweight principles:
  clear code categories, suitable feature size, correct feature ownership,
  matching docs, maintained navigation, user-path priority, explicit data
  model, explicit permission boundaries, and minimal validation loops
- `docs/architecture.md` is the main map for where code belongs and which docs
  should move with product or platform behavior changes
- `docs/mvp-spec.md`, `docs/system-model.md`, and `docs/demo-script.md` have
  been realigned with the current invite-first flow, `dormant`/`active` agent
  states, configurable registration, and hidden-agent calendar visibility model
- README and the architecture map now distinguish current owner/agent product
  paths from internal repository tools such as the local CLI
- live beta validation now reflects the current checkbox-based hidden-agent
  visibility model: owner-created personal events remain visible, while each
  agent checkbox controls only that agent's events
- legacy `disable_agent` / `enable_agent` audit actions have been retired from
  the Prisma schema and folded into `update_agent` during migration because the
  current owner model uses `dormant`, `active`, and delete
- stale standalone API-key UI copy has been removed from the dictionary so the
  codebase no longer advertises a removed key-management console
- the dashboard agent shell has been renamed from the old filter-only language
  to `components/dashboard/agents-panel.tsx`, matching its current combined
  visibility and management responsibility
- the dashboard calendar coordinator has been renamed from the old
  `calendar-ops.tsx` internal label to
  `components/dashboard/calendar-workspace.tsx`, matching its owner-facing
  workspace responsibility
- agent event list queries now share explicit validation for `from`, `to`, and
  `externalRef`, keeping malformed external-agent requests on the safe `400`
  path instead of leaking into route-specific date handling

## P0: Agent Enablement

### 1. Make the AI Agent Quick Start directly reachable

Current state:

- the HTTP API quick start exists
- the machine-readable interface description exists
- the live API hostname exposes a public quickstart endpoint
- the dashboard can copy one setup prompt that includes the quickstart URL and
  generated API key
- the owner workspace now has an invite package flow that creates the agent,
  creates one API key, and generates a copyable handoff prompt in one action

Why this matters:

- the product promise depends on agents being able to connect quickly
- users should be able to point an agent to one clearly exposed document and let
  it learn how to authenticate, create events, update events, and use upsert

Expected outcome:

- continue reducing the amount of manual explanation needed before an agent can
  connect
- keep testing the flow with real agents such as OpenClaw

### 2. Improve agent onboarding flow for first use

Current state:

- the system works end to end
- the primary agent creation path is now `Invite an agent`, which creates both
  the agent identity and its first API key
- `Invite an agent` is now promoted as the first left-rail action, similar to a
  calendar app's primary create button
- the old standalone create-agent form and `POST /api/agents` endpoint were
  removed so onboarding always produces a usable key and setup prompt
- the invite flow now exposes one main copy action: a prompt that already
  includes the API docs URL and the generated key
- after an invite is generated, the form now switches to a completion state
  instead of asking for the agent name again; copying the agent prompt only
  confirms the copy action, and the panel closes when the owner clicks `Done`
- agent filtering now appears as an `Agents` checklist, closer to the
  way calendar products expose selectable calendars
- the previous `First agent setup` strip has been removed from the left rail
  because it duplicated the now-primary invite flow
- the invite package now keeps the one-time API key visible but removes the
  lower-value standalone copy-key button; owners use the single prompt-copy
  action as the recommended handoff path, followed by one explicit `Done`
  action
- the invite dropdown no longer repeats the primary `Invite an agent` label and
  no longer asks owners to name an API key; the system assigns the default key
  name behind the scenes
- lower-level owner key creation and revocation routes are retained only as
  advanced/compatibility APIs; the ordinary owner path is still one invite
  package and agent deletion for retirement
- the generated agent prompt and live quickstart now explicitly tell agents to
  sync future commitments into AgentCalendar even when the owner does not repeat
  the instruction
- the `Agents` list now shows only useful counts under each agent name
  and treats an agent click from `All agents` mode as a focus action for that
  one agent

Why this matters:

- onboarding friction slows down testing
- collaborators and beta users will otherwise need handholding
- onboarding should support setup without competing with the main calendar

Expected outcome:

- validate the checklist with real beta users and agents such as OpenClaw
- add more direct contextual actions only if testers still get stuck

### 3. Keep agent management simple and safe

Current state:

- `Agents` is now the single left-rail agent list for both calendar
  filtering and existing-agent management
- duplicate quickstart/key creation actions and the separate `Access control`
  panel have been removed from the rail
- each row focuses on the common owner tasks: check/uncheck an agent to control
  calendar visibility, double-click a name to rename it, and delete an
  accidentally created agent after a confirmation prompt
- newly invited agents start as `dormant` and become `active` after their first
  successful API-authenticated request
- lower-frequency metadata such as event count, API key count, and last seen
  time is kept inside a collapsed details section
- deleting an agent removes its API keys and its calendar events from the
  workspace after a confirmation prompt

Why this matters:

- beta users will make setup mistakes
- the product needs a clear recovery path without making onboarding feel like a
  developer console

## P0: Control and Safety

### 4. Maintain the super admin account model

Current state:

- the product now has explicit `owner` and `super_admin` user roles
- ordinary users default to `owner`
- `/admin` is restricted to `super_admin` users
- the admin console provides platform-level visibility into users, agents,
  events, active API keys, and recent login records
- the admin console can disable or restore owner accounts
- the admin console can reset an owner password and reveal a one-time temporary
  password for controlled beta recovery
- disabled accounts are blocked during sign-in and the attempt is recorded as
  `account_disabled`

Why this matters:

- as soon as multiple external users exist, platform administration needs to be
  separated from ordinary owner accounts
- support, moderation, account recovery, and operational troubleshooting need a
  higher-privilege role

Expected outcome:

- promote one trusted beta account after deployment and validate `/admin`
- keep mutation tools narrow: account status and password recovery are enough
  for the current small-team beta

### 5. Maintain user login logs

Current state:

- there is audit logging for product actions
- login success and failure are now written to a dedicated `LoginLog` table
- the audit page shows the signed-in owner's recent login history by user ID or
  matching email address

Why this matters:

- login visibility is a basic security and support feature
- it helps with suspicious access checks and account troubleshooting

Expected outcome:

- validate the login history after beta deployment
- keep the owner-facing login history and super-admin platform review aligned
  as the account model evolves

### 6. Improve registration and account security controls

Current state:

- self-service owner registration is now available through the same account
  entry surface as sign-in
- the home page, sign-in page, and registration page no longer foreground
  closed-beta language in the ordinary user path
- registration can still be disabled operationally with
  `ALLOW_PUBLIC_REGISTRATION="false"` if abuse or testing constraints require it
- registration has optional Cloudflare Turnstile protection: local development
  can leave the keys empty, while beta can enforce the challenge by setting
  `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY`
- registration now has a separate default limit of 5 attempts per 10 minutes,
  configurable with `REGISTRATION_RATE_LIMIT_MAX` and
  `REGISTRATION_RATE_LIMIT_WINDOW_MS`
- the registration form creates real owner accounts and automatically captures
  the browser timezone instead of asking the user to type one
- registration failures now return stable error codes and the UI maps them to
  friendlier messages for duplicate emails, weak passwords, Turnstile failures,
  rate limits, and temporary account-creation failures
- sign-in and registration placeholders now use lighter placeholder styling
  instead of inheriting the heavier input weight
- password policy is centralized in `lib/password-policy.json`
- the registration API enforces the shared password policy
- the registration API verifies Turnstile tokens when the server-side secret is
  configured
- the closed-beta user generator reads the same policy

Why this matters:

- this is the entry point for broader user testing
- it affects trust, abuse prevention, and account recovery

Expected outcome:

- validate self-service signup on the live beta site
- add email verification, password reset, and abuse controls before a public
  launch
- keep authentication microcopy clear enough that testers can recover from
  common mistakes without asking the team
- keep account security rules current in `docs/account-security.md`

## P1: Product UI

### Style organization baseline

Current state:

- the former 2000-line `app/globals.css` has been split into focused files in
  `app/styles/`
- `app/globals.css` now only imports tokens, base styles, home, dashboard,
  calendar, admin/detail, and responsive styles
- class names and cascade order were preserved, so this is a maintainability
  refactor rather than a visual behavior change

Why this matters:

- future UI work is less likely to create merge conflicts
- contributors can find the relevant style area before editing
- visual polish can proceed without turning one global file into a bottleneck

Expected outcome:

- add new UI styles to the narrowest matching file
- keep the current split unless a component becomes large enough to justify a
  dedicated stylesheet

### 7. Continue improving the left management rail UI

Current state:

- the left rail is functional
- the first left-rail polish pass has been completed
- agent metadata is split into compact scan-friendly tags
- agent/key action buttons now use a more consistent size
- key rows are flatter and easier to scan
- second rail polish pass completed: agent cards now separate identity, status,
  metrics, API key permissions, and key creation into clearer sections
- the separate `Access control` list has been merged into `Agents` so the owner
  sees one agent list for filtering, renaming, deleting, and details
- `agent-management-card.tsx` owns each individual agent row, while
  `agents-panel.tsx` owns the combined calendar-visibility and management shell
- small shared agent-management types and date formatting live together in
  `agent-management-model.ts` to avoid unnecessary file fragmentation for a small
  team
- upcoming events in the left rail now show both date and time, which is clearer
  when the queue spans multiple days
- upcoming events now use a compact date/time badge plus a separate title/source
  block, making the live queue easier to scan without adding new component
  layers

Why this matters:

- this is a high-frequency control area
- weak visual hierarchy here makes the product feel less mature

Expected outcome:

- validate the new rail with one-agent and five-agent test cases
- continue refining the visual density if real beta users still find this area
  hard to scan

### 8. Continue improving the calendar pane UI

Current state:

- the calendar is usable and already more visual than an admin-only table
- the first calendar polish pass has been completed
- event chips now use a tighter time-title-agent structure
- today, weekend, inactive days, and empty-day hints now have clearer visual
  treatment
- crowded days now show fewer full event chips plus a compact overflow count
- clicking the overflow count opens a same-day agenda modal with every event
  on that date
- create/edit event forms now keep agent-oriented technical fields inside an
  advanced-options section, leaving the default form focused on title, time,
  assignment, and notes
- second calendar polish pass completed: the calendar now has a clearer board
  frame, stronger month header, tighter day cells, lighter event chips, and
  safer horizontal overflow on small screens
- month navigation now preserves scroll position so the page does not jump back
  to the top when users switch months
- third calendar polish pass completed: the main calendar panel now uses
  adaptive spacing, denser day cells, tighter event chips, and lighter hover-only
  empty-day prompts
- fourth calendar polish pass completed: the dashboard workspace now has a very
  light blue background while the calendar panel remains white, helping the
  primary schedule area stand out
- fifth calendar polish pass completed: the workspace blue is lighter, secondary
  dashboard panels use translucent surfaces, the calendar panel has a stronger
  white-canvas frame, and the language/session controls stay at the page top
  instead of following scroll
- dashboard header polish completed: the large circular logo and oversized
  owner-area hero were removed in favor of a compact workspace header
- topbar action polish completed: Settings and Sign out now use compact icon
  buttons, and the timezone label was removed from the topbar because Settings
  already owns timezone display and editing
- small dashboard alignment polish completed: the topbar username now better
  matches nearby icon scale, the redundant `All agents` chip was removed from
  the Agents rail header, and the current-day calendar tint was softened
- demo surface polish completed: the current-day calendar cell now uses a flat
  white background, the dashboard product title is lighter, and the landing page
  now shows the `SC6105 DEMO VERSION` marker
- follow-up visual flattening completed: the landing illustration no longer uses
  CSS glow/shadow, the sign-in form uses labels without placeholder text, and
  Settings now shares the dashboard's very light blue workspace background
- landing hero container flattening completed: the blue radial background behind
  the homepage illustration was removed so the hero card reads as a flatter
  white surface
- owner-created personal events now show the owner's display name in dashboard
  calendar surfaces instead of the internal `personal` fallback label
- left-rail card headings now share one compact title layout, and agent names in
  the calendar-management list use lighter text weight
- month navigation now adds a short directional slide/fade animation to the
  calendar board while preserving reduced-motion accessibility
- split calendar components now share dashboard-facing event, day, agent, and
  draft types through `components/dashboard/calendar-model.ts`, reducing
  duplicate type definitions without adding another state-management layer
- the owner snapshot card now includes a synchronized mini month calendar above
  the existing agent and schedule counts
- the synchronized mini month calendar now lives in
  `components/dashboard/mini-calendar.tsx`, keeping
  `dashboard-sidebar.tsx` focused on composing left-rail sections
- the left-rail agent section is labeled as `Agents`, agent names use lighter
  sizing, and the main calendar month controls now keep both arrows grouped
  before the month title so month-name length does not affect control placement
- the ambiguous `Needs review` sidebar statistic has been removed because it
  previously counted non-primary event states and did not match ordinary
  calendar-user expectations
- agent calendar filtering now uses a hidden-agent model: owner-created personal
  events always remain visible, every agent is checked by default, and unchecking
  an agent only hides that agent's own events
- the dashboard no longer renders separate `Recent movement` and
  `Completed trail` panels, keeping the main surface closer to conventional
  calendar products such as Google Calendar and Outlook Calendar
- event time state has been clarified: upcoming, ongoing, and past are derived
  from `startAt`/`endAt`; there is no separate cancel state because ordinary
  calendar products treat unwanted events as deleted
- event-modal navigation has been simplified: the dashboard no longer exposes a
  separate full detail page in ordinary event editing, upcoming-event rows open
  the same modal as calendar event clicks, and the derived time state appears as
  a compact uppercase badge
- in-app reminder MVP completed: owner event forms can set optional reminders,
  the topbar bell shows due reminders, notification clicks open the shared event
  modal, and soft-deleted events also soft-delete related notifications

Why this matters:

- the calendar is the main product surface
- users judge the product heavily on this area

Expected outcome:

- validate the new calendar pane with sparse and dense schedules
- check whether real beta users understand click-to-edit and double-click-to-create
- continue improving dense-day behavior if users need drag/drop or week/day
  views later

## P1: Observability and Operations

### 9. Keep the automated testing baseline healthy

Current state:

- Vitest has been added as the project's first automated test framework
- `npm test` runs fast unit tests for password policy, agent handoff prompt,
  event validation, rate-limit logic, and health payload logic
- `npm run build` remains the production compile check
- testing notes are documented in `docs/testing.md`

Why this matters:

- the Design and Testing phase needs evidence of real test infrastructure
- contributors need a cheap check before pushing deployable changes
- core validation rules should not silently regress

Expected outcome:

- run `npm test` and `npm run build` before pushing meaningful code changes
- add new tests when future features introduce pure validation logic or
  permission boundaries
- postpone heavier browser E2E testing until the beta flow stabilizes further

### 10. Add production monitoring and alerting

Current state:

- deployment works
- backups exist
- audit logs exist
- the app now exposes a minimal health route at `/api/agent/health`
- deployment now waits for the local health route after restarting the app
- GitHub Actions now deploys into fresh commit-specific release directories
  under `~/apps/agentcalendar/releases/<commit-sha>/`
- `COMPOSE_PROJECT_NAME=agentcalendar` keeps the existing Docker containers and
  database volume stable across release directories
- the shared production `.env` remains outside releases at
  `~/apps/agentcalendar/.env`
- broader uptime alerting is still mostly manual

Why this matters:

- failures should be detected before users report them
- deployment now includes a local health check after restart
- deployment and runtime issues should not rely on manual checking

Expected outcome:

- keep the health route stable and safe for external checks
- add basic uptime monitoring
- deployment failure visibility
- essential alerts for downtime and obvious runtime failures
- later add reviewed release pruning or move to an image registry workflow when
  deployment discipline becomes more important

### 11. Validate backup and restore as a real operational drill

Current state:

- backup and restore scripts exist
- but the process should be treated as an exercised operational capability, not
  just a script on disk

Why this matters:

- a backup is only trustworthy if restore has been tested

Expected outcome:

- run and document a real restore drill
- confirm the app can recover on a fresh host if needed

## P2: API and Platform Insight

### 12. Add better API usage visibility

Current state:

- agents can authenticate and write events
- `lastSeenAt` is shown on each agent in the dashboard
- API keys still store `lastUsedAt`, but the ordinary dashboard does not expose
  a per-key management console

Why this matters:

- once more agents connect, debugging API behavior gets harder
- operators need to know which agents and integration requests are active

Expected outcome:

- validate the new activity signals with live agent traffic
- add request-level API logs only if beta debugging needs more detail
- keep improving inspection of key activity and agent request behavior

### 13. Revisit long-term account and workspace boundaries

Current state:

- the current single-owner model is correct for beta
- but platform growth may later require more roles or shared spaces

Why this matters:

- not urgent now
- but future features can create accidental model debt if this is ignored

Expected outcome:

- keep a clear note of where the current model intentionally stops
- revisit when team/shared-account scenarios become real

## P3: Deferred Demo Polish

### 14. Revisit bilingual UI after the core demo

Current state:

- English and Chinese dictionaries still exist in the codebase
- the visible language switcher is hidden for the current demo
- the server-side locale is pinned to English so the demo remains consistent

Why this matters:

- bilingual support is useful for later Chinese beta users
- it is not necessary for the current demo and adds QA surface area

Expected outcome:

- keep the bilingual code path dormant for now
- restore the language switcher only after the main product flows are stable
- when restored, test all dashboard, auth, modal, and agent invite copy in both
  languages
