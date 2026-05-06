# Optimization Roadmap

This document records the next optimization pass after the live beta became
functional. It focuses on product order, core capability, visual quality, and
collaboration safety.

The goal is not to rewrite the product. The goal is to improve the parts that
will matter most as more beta users, agents, and collaborators enter the
project.

## Current Assessment

AgentCalendar is already a working live beta:

- human owners can sign in and manage agents
- owners can create, edit, and delete calendar events
- agents can create, update, delete, list, and upsert events through HTTP API
- agent-created events are visible to the owning human account
- the beta site is deployed through GitHub Actions
- the human site and agent API are separated by hostname

The backend and frontend boundaries are now both clear enough for a 2-3 person
team. The most important next step is to keep the codebase from drifting back
into oversized dashboard files, stale feature names, or broad stylesheets.

## Guiding Principles

- Preserve the working beta behavior.
- Prefer small, reviewable changes.
- Improve the high-frequency user surfaces first.
- Do not add broad new product scope until the current core flows feel clean.
- Treat merges to `main` as deployable changes.

## Phase 1: Safety and Collaboration Hygiene

### 1. Review database port exposure

Current state:

- Docker Compose binds PostgreSQL to `127.0.0.1:5432`.

Why this matters:

- the app and database can communicate through Docker's internal network
- exposing the database port publicly is unnecessary for normal beta operation
- if the cloud firewall is misconfigured, this becomes avoidable risk

Recommended outcome:

- keep PostgreSQL bound to `127.0.0.1:5432` or remove the exposed port entirely
- document how to connect locally for maintenance if needed

### 2. Keep collaboration documents visible

Current state:

- collaboration rules exist
- system model exists
- prioritized TODO list exists
- GitHub Actions deploys into commit-specific release directories instead of a
  persistent overwrite-only source directory
- the agent creation surface has been simplified to the one-step invite flow;
  the old create-agent-only UI and route have been removed
- Docker Compose uses a fixed `COMPOSE_PROJECT_NAME=agentcalendar` so the
  database volume stays stable across release directories

Why this matters:

- new contributors need a map before editing
- otherwise they will push logic into the nearest large file
- deployment should not depend on historical files that are no longer tracked by Git
- agent onboarding should not have a hidden partial path that creates an agent
  without a usable key or setup prompt

Recommended outcome:

- keep `README.md`, `docs/collaboration-rules.md`, `docs/system-model.md`,
  and this roadmap current
- add architecture notes when large files are split
- add a reviewed release-pruning step or move to an image registry if release
  directory storage becomes a concern

### 3. Clean local workspace boundaries

Current state:

- the local workspace contains unrelated untracked files outside the tracked
  AgentCalendar project files

Why this matters:

- this does not affect the deployed app
- but it can confuse local development and future commits

Recommended outcome:

- keep non-project files outside the project root where practical
- update `.gitignore` only for repeatable project-generated artifacts

## Phase 2: Agent Enablement

### 4. Make the agent quick start directly reachable

Current state:

- the HTTP API quick start exists in `docs/agent-api-quickstart.md`
- the machine-readable interface exists in `docs/agent-interface.json`
- the live API hostname exposes `GET /api/agent/quickstart`
- the dashboard invite flow creates an agent, creates the first API key, and
  copies one complete setup prompt that already includes the docs URL

Why this matters:

- this is central to the product promise
- owners should be able to tell an AI agent: read this URL, use this API key,
  and manage my calendar

Recommended outcome:

- continue refining the handoff so the generated API key, docs URL, and setup
  instructions feel like one obvious flow
- the owner workspace now includes an invite package flow that creates the
  agent identity, creates its first API key, and produces a copyable handoff
  prompt in one action
- add a copyable curl example using `https://api.agentcalendar.net` if users
  still need lower-level debugging help

Acceptance check:

- a user can generate one invite package, copy one setup prompt, and hand it to
  an external agent without extra explanation
- the preferred path is now one invite action rather than separate create-agent
  and create-key steps

### 5. Improve first-use agent onboarding

Current state:

- the system works end to end
- the owner workspace now offers an `Invite an agent` flow that creates the
  agent plus first API key together
- the invite flow is promoted to the top of the left rail as the primary action
- the invite flow now uses one main copy action because the generated prompt
  already includes the docs URL and API key
- the post-submit state now hides the input fields, shows that the invite
  package is ready, keeps the panel open after copying the prompt, and closes
  only when the owner clicks `Done`
- agent filtering is presented as an `Agents` checklist so owners can
  quickly decide which agent schedules are visible
- the previous `First agent setup` strip has been removed from the left rail
  because it duplicated the now-primary invite flow
- invite packages now emphasize one recommended handoff action: keep the raw
  API key visible for transparency, but ask owners to copy the complete prompt
  for agents instead of copying the key separately; the extra invite-another
  action has been removed to keep the completion state simple
- lower-level owner key creation and revocation routes are retained only for
  advanced recovery and compatibility; the ordinary dashboard avoids a separate
  key-management console
- agent calendar cards now avoid repeating the slug under the display name, and
  the hidden-agent checkbox model keeps owner-created personal events visible
  while each checkbox controls only that agent's events

Recommended outcome:

- test the checklist with real first-time owners
- keep reducing manual explanation around agent handoff
- keep the merged `Agents` panel focused on the user's mental model:
  checkbox controls calendar visibility, names are editable by double-click,
  mistaken agents can be deleted from the primary row, and lower-frequency
  metadata stays inside collapsed details

## Phase 2.5: Testing Baseline

### 6. Maintain lightweight automated tests

Current state:

- Vitest is configured as the project's first automated test runner
- `npm test` covers stable logic that does not require the database or browser
- current tests cover password policy, agent setup prompts, event validation,
  rate limiting, and health payload generation
- `npm run build` remains the production build validation step

Why this matters:

- the project needs concrete testing evidence for the Design and Testing phase
- small unit tests catch validation regressions without slowing development
- new contributors need a safe first check before opening pull requests

Recommended outcome:

- keep unit tests focused on validation, permissions, and pure business logic
- add integration or browser E2E tests only when the beta workflow becomes more
  stable and the maintenance cost is justified
- document any new test category in `docs/testing.md`

Acceptance check:

- `npm test` passes
- `npm run build` passes
- tests remain fast enough to run before ordinary commits

## Phase 3: Product UI

### 7. Maintain the left management rail

Current state:

- the left rail is functional
- the first left-rail polish pass has been completed
- the old `Access control` panel has been merged into the single `Agents` panel
- each agent row focuses on the owner-facing tasks: show/hide calendar events,
  rename by double-click, delete mistaken agents, and inspect details
- legacy `disable_agent` / `enable_agent` audit enum values have been retired;
  old rows are normalized to `update_agent` during migration
- lower-frequency metadata such as event count, API key count, and last seen
  time stays inside the collapsed details area
- upcoming events now use a compact date/time badge plus title/source text, so
  cross-day queues are easier to scan

Recommended outcome:

- validate one-agent and five-agent cases on the live beta
- avoid reintroducing separate key consoles or disable controls unless beta
  feedback shows a clear need
- tune spacing further only if the rail still feels too dense after real use

Acceptance check:

- one agent and five agents both remain readable
- the owner can quickly find invite, show/hide, rename, delete, and details
- the panel still feels like one product surface rather than a developer console

### 8. Refine the calendar pane

Current state:

- the calendar is usable
- it already carries the main product idea better than a table
- the first calendar-pane polish pass has been completed
- day cells now distinguish today, weekends, inactive dates, and empty hover
  states more clearly
- event chips now show time, title, and owner/agent in a compact scan-friendly
  structure
- dense days show a compact overflow count after the first three events
- clicking the overflow count opens a day-agenda modal so users can review all
  events on that date without leaving the dashboard
- create/edit event forms now hide timezone, status, external reference, and
  raw metadata behind advanced options so ordinary owner scheduling stays simple
- second calendar polish pass completed: the month header, weekday strip, board
  framing, day density, event chip weight, and mobile overflow behavior have
  been tightened
- month navigation now preserves scroll position so users stay focused on the
  calendar body when switching months
- third calendar polish pass completed: the calendar panel uses adaptive spacing,
  slightly denser day cells, tighter event chips, and lighter empty-day prompts
  so the main surface wastes less space without changing behavior
- fourth calendar polish pass completed: the dashboard workspace now uses a very
  light blue background while the calendar panel stays white, giving the primary
  schedule surface a clearer visual frame
- fifth calendar polish pass completed: the workspace blue was softened, non-
  calendar dashboard panels now recede with translucent surfaces, the calendar
  panel has a stronger white-canvas frame, and the top language/session controls
  no longer follow page scroll
- dashboard header polish completed: the large logo-led owner hero was reduced
  to a compact workspace header so the main calendar gets more vertical space
- topbar action polish completed: Settings and Sign out now use compact icon
  buttons, while the timezone text was removed from the topbar because the
  owner can manage it from Settings
- small dashboard alignment polish completed: the topbar username now better
  matches nearby icon scale, the redundant `All agents` chip was removed from
  the Agents rail header, and the current-day calendar tint was softened
- demo surface polish completed: the current-day calendar cell now uses a flat
  white background, the dashboard product title uses lighter text weight, and
  the landing page carries the `SC6105 DEMO VERSION` marker
- follow-up visual flattening completed: the landing illustration no longer uses
  CSS glow/shadow, the sign-in form relies on labels instead of placeholders,
  and Settings now shares the dashboard's very light blue workspace background
- landing hero container flattening completed: the blue radial background behind
  the homepage illustration was removed so the hero card reads as a flatter
  white surface
- event-modal navigation polish completed: ordinary dashboard users now stay in
  the inline event modal instead of being sent to a separate detail page, event
  time state is shown as a compact uppercase badge, and upcoming-event rows open
  the same modal as calendar event clicks

Recommended outcome:

- validate sparse and dense schedules on the live beta
- keep event chips easy to scan when several agents write to the same day
- keep the create/edit modal lightweight
- consider week/day views later only if beta users regularly need time-block
  precision beyond the monthly overview

Acceptance check:

- the calendar remains readable at a glance
- click and double-click behavior is obvious enough without heavy instruction
- the main field feels like the product center, not just a data output area

## Phase 4: Frontend Structure

### 9. Keep the dashboard server component as orchestration

Current state:

- `app/dashboard/page.tsx` is now a compact orchestration layer for session
  loading, dashboard data loading, route href construction, and component
  composition
- first split completed: the top dashboard header now lives in
  `components/dashboard/dashboard-header.tsx`
- second split completed: the owner summary, mini calendar, agent manager, and
  upcoming queue now live in
  `components/dashboard/dashboard-sidebar.tsx`
- sidebar refinement completed: the synchronized mini month calendar now lives
  in `components/dashboard/mini-calendar.tsx`, keeping the sidebar component as
  a section composer instead of a mixed composer/view file
- third split completed: agent status, rename/delete actions, metadata details,
  and calendar visibility controls now live through the combined
  `components/dashboard/agents-panel.tsx` and
  `components/dashboard/agent-management-card.tsx` path
- fourth split completed: calendar range calculation, filter parsing, Prisma
  dashboard queries, and dashboard-derived state now live in
  `lib/dashboard-data.ts`
- separate recent/completed activity panels were removed from the dashboard to
  keep the product closer to conventional calendar tools
- event display state was normalized so upcoming, ongoing, and past are derived
  from event time; cancellation was removed from the event model in favor of
  direct event deletion
- in-app reminder MVP completed: owner event forms can set optional reminders,
  the topbar bell shows due reminders, notification clicks open the shared event
  modal, and soft-deleted events also soft-delete related notifications

Why this matters:

- the file is now workable for multiple contributors
- over-splitting would add more coordination cost than value for the current
  team size

Recommended outcome:

- keep the page file as an orchestration layer
- avoid additional micro-splitting unless a file becomes hard for a 2-3 person
  team to review or safely edit

Completed split:

- `components/dashboard/dashboard-header.tsx` completed
- `components/dashboard/dashboard-sidebar.tsx` completed
- `components/dashboard/mini-calendar.tsx` completed
- `components/dashboard/agents-panel.tsx` completed as the combined agent
  visibility and management shell
- `components/dashboard/agent-management-card.tsx` completed
- `components/dashboard/agent-management-model.ts` completed
- `lib/dashboard-data.ts` completed

### 10. Split the calendar client component

Current state:

- first split completed: the visual calendar panel, month navigation, day cells,
  event pills, event grouping, and overflow entry now live in
  `components/dashboard/calendar-grid.tsx`
- second split completed: the shared modal shell now lives in
  `components/dashboard/calendar-modal.tsx`
- third split completed: shared create/edit event fields now live in
  `components/dashboard/calendar-event-form-fields.tsx`
- fourth split completed: create/update/delete fetch calls, API error parsing,
  and submit state now live in
  `components/dashboard/use-calendar-event-actions.ts`
- fifth split completed: day agenda modal content now lives in
  `components/dashboard/calendar-day-agenda.tsx`
- `components/dashboard/calendar-workspace.tsx` still owns create/edit/day-agenda
  modal visibility and post-success refresh decisions
- dashboard calendar types and local date helper functions now live in
  `components/dashboard/calendar-model.ts`, so split calendar components share
  one event/day/agent contract without adding a heavier state layer

Recommended outcome:

- keep `calendar-workspace.tsx` as the calendar interaction coordinator for now
- split further only if create/edit/day-agenda logic grows beyond reviewable
  size or starts causing merge conflicts
- keep small view-model types in `calendar-model.ts` before duplicating them
  across calendar grid, agenda, and event form components

Completed split:

- `components/dashboard/calendar-model.ts` completed
- `components/dashboard/calendar-workspace.tsx` completed as the calendar
  interaction coordinator
- `components/dashboard/calendar-grid.tsx` completed
- `components/dashboard/calendar-day-agenda.tsx` completed
- `components/dashboard/calendar-modal.tsx` completed
- `components/dashboard/calendar-event-form-fields.tsx` completed
- `components/dashboard/use-calendar-event-actions.ts` completed

### 11. Split global CSS into focused files

Current state:

- `app/globals.css` is now an import manifest rather than a 2000-line stylesheet
- app-wide visual code is split into focused files under `app/styles/`
- the split preserves the original class names and cascade order, so it is a
  low-risk collaboration refactor rather than a visual redesign

Completed split:

- `app/styles/tokens.css`
- `app/styles/base.css`
- `app/styles/home.css`
- `app/styles/dashboard.css`
- `app/styles/calendar.css`
- `app/styles/admin-detail.css`
- `app/styles/responsive.css`

Maintenance rule:

- add new styles to the narrowest matching file before adding to `base.css`
- keep media-query overrides in `responsive.css` unless a component-local file
  becomes necessary later

## Phase 5: Control and Observability

### 11. Keep contributor workflow lightweight

Current state:

- GitHub private-repository collaboration is active
- `CONTRIBUTING.md` now gives new collaborators a single onboarding entry point
- `.github/pull_request_template.md` now asks contributors to state change type,
  validation, and deployment impact before review
- `.github/ISSUE_TEMPLATE/` now provides structured forms for feature tasks,
  bug reports, and UI polish work
- `docs/collaboration-rules.md` remains the concise project policy reference

Recommended outcome:

- keep normal contributors working through branches and pull requests
- assign work through scoped GitHub issues with clear acceptance criteria
- avoid requiring direct Tencent Cloud server access for ordinary development
- keep PRs small enough to review before automatic beta deployment

Acceptance check:

- a new collaborator can find setup, testing, PR, and deployment expectations
  without asking for a separate explanation
- a new issue can be assigned without recreating the task context in chat

### 12. Add user login logs

Current state:

- product actions are audited
- login success and failure are now tracked in a dedicated `LoginLog` table
- the owner-facing audit page shows recent login history for the signed-in user

Recommended outcome:

- validate live logging after the beta deployment
- add super-admin-level login review before opening broader registration

### 13. Add a super admin model

Current state:

- users now have explicit `owner` and `super_admin` roles
- ordinary users default to `owner`
- `/admin` is restricted to `super_admin`
- the admin console shows platform totals, recent users, and recent login
  records
- super admins can disable or restore owner accounts and issue a one-time
  temporary password for account recovery
- disabled accounts are blocked at sign-in and logged with the
  `account_disabled` reason

Recommended outcome:

- promote one trusted beta account after deployment
- validate that non-admin owners cannot access `/admin`
- keep deeper powers, such as deleting users or viewing full owner workspaces,
  deferred until the admin workflow is clearer

### 14. Improve API usage visibility

Current state:

- API keys store `lastUsedAt`
- agents store `lastSeenAt`
- the dashboard shows owner-visible agent activity through `lastSeenAt`
- audit logs record event mutations
- there is not yet a dedicated request-level API log view

Recommended outcome:

- show recent API usage per agent
- make failed integration debugging easier
- consider request-level or per-key logging later if needed

## Phase 6: Account Opening

### 15. Open controlled account registration

Current state:

- self-service owner registration is available as a peer to sign-in
- the registration page creates real owner accounts and redirects back to
  sign-in
- the form only asks for email and password; workspace timezone is detected in
  the browser and sent as a hidden field
- registration still respects `ALLOW_PUBLIC_REGISTRATION="false"` as an
  operational kill switch
- registration now supports optional Cloudflare Turnstile: beta can enforce it
  with `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY`, while local
  development can leave those values empty
- registration now has a separate default rate limit of 5 attempts per 10
  minutes, configurable independently from sign-in
- registration errors now use API-level error codes and localized UI messages
  for duplicate email, weak password, Turnstile failure, rate limiting, invalid
  fields, and temporary creation failure
- sign-in and registration input placeholders use lighter visual styling so the
  hint text reads like hint text rather than real input

Recommended outcome:

- validate the live signup path with a small group before inviting broader
  testers
- add email verification, password reset, and stronger abuse controls before a
  public launch

### 16. Plan mature authentication later

Current state:

- credentials login works
- NextAuth-compatible tables and routes exist for future OAuth direction
- password rules are centralized in `lib/password-policy.json`
- the registration API and manually issued account generator use the shared
  policy

Recommended outcome:

- document that current production login is credentials-based
- keep self-service registration controlled until email verification, password
  reset, and abuse controls are designed
- later evaluate Google sign-in once the credentials flow is operationally safe

### 17. Re-enable bilingual UI later

Current state:

- the Chinese dictionary and language switcher component remain in the project
- the demo build hides the language switcher and pins the UI to English

Recommended outcome:

- treat bilingual support as the lowest-priority demo item
- restore it only when the team is ready to QA every visible auth, dashboard,
  modal, and agent handoff string in both languages

## Recommended Execution Order

1. Review and reduce database port exposure.
2. Add dashboard-level agent quick start and setup prompt copy actions.
3. Add and maintain the lightweight automated testing baseline.
4. Redesign the left management rail.
5. Refine the calendar pane.
6. Add contributor onboarding and PR review guardrails.
7. Split the dashboard page into smaller components.
8. Split the calendar client component.
9. Use the split stylesheet structure for future UI work.
10. Add login logs.
11. Add a minimal super admin model.
12. Improve API usage visibility.
13. Revisit public registration.
14. Re-enable bilingual UI after the core demo is stable.

## Definition of Done for Each Optimization

For every optimization:

- the existing beta flow still works
- `npm run build` passes
- the change is small enough to review
- user-facing changes are tested in the browser
- any new behavior is reflected in `README.md` or `docs/` when relevant
