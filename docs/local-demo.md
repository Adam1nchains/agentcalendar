# Local Demo

## Fastest Path

From the project root, run:

```bash
npm run demo:run
```

That command will:

1. Start PostgreSQL with Docker Compose
2. Generate Prisma client
3. Seed a demo owner account and demo calendar data
4. Build the app for a clean local demo run
5. Start the local site on `http://localhost:3000`

## What To Open

Open this URL in your browser:

- `http://localhost:3000`

## Demo Login

Use this seeded owner account:

- Email: `demo-owner@agentcalendar.local`
- Password: `AgentCalendarDemo2026!`

## What To Check

1. Homepage loads correctly
2. You can log in with the seeded owner account
3. Dashboard shows the graphical monthly calendar
4. Left rail shows the invite flow and agent calendar controls
5. Event modals open from the calendar for inline editing and deletion
6. Settings is reachable and links to the activity log
7. Agent checklist visibility and month switching work

## Optional Manual Flow

If you want to test self-registration instead of using the seeded account:

1. Open `http://localhost:3000/register`
2. Register a new owner account
3. Sign in and repeat the dashboard checks

Cloudflare Turnstile is optional locally. If
`NEXT_PUBLIC_TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY` are empty, the local
registration flow skips the bot challenge.
