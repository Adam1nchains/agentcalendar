# Tencent Cloud Deployment Notes

This document records the current Tencent Cloud beta deployment shape and the
portable steps needed to recreate it.

Target environment:

- Tencent Cloud server in Singapore
- 2 vCPU / 4 GB RAM
- Single machine deployment
- Cloudflare-managed domain and tunnel routing

## Deployment Goal

For the current beta deployment, the goal is not a full public launch.

The goal is:

1. Run the app reliably on the server
2. Keep deployment portable
3. Keep rollback simple
4. Protect the site before opening it publicly

## Recommended Shape

Use one Linux server with:

- Docker Engine
- Docker Compose
- AgentCalendar app container
- PostgreSQL container bound to localhost only
- Reverse proxy container later if needed

For the current beta, a single-machine Docker Compose setup is enough.

## Suggested Rollout Order

1. Prepare the server
2. Install Docker and Docker Compose
3. Pull or copy the repository to the server
4. Create production `.env`
5. Start `db`
6. Run Prisma migrations
7. Build and start the app
8. Test using server IP first
9. Only after that, bind `agentcalendar.net`
10. Add HTTPS and external access protection

## Recommended Public Hostnames

Split human traffic and agent traffic.

- `beta.agentcalendar.net`: human-facing web app behind Cloudflare Access
- `api.agentcalendar.net`: agent-facing API without Cloudflare Access

The app can stay on one server and one container stack. The separation is at
the hostname and routing layer.

## Server Preparation

Recommended OS:

- Ubuntu 22.04 LTS or 24.04 LTS

Create a dedicated working directory:

```bash
mkdir -p ~/apps/agentcalendar
cd ~/apps/agentcalendar
```

## Runtime Requirements

Install:

- `git`
- `docker`
- `docker compose`

Node.js does not need to be installed on the server if you deploy with Docker only.

## Production Environment File

Create a production `.env`.

Minimum required values:

```env
NEXTAUTH_URL=http://YOUR_SERVER_IP:3000
NEXTAUTH_SECRET=REPLACE_WITH_A_LONG_RANDOM_SECRET
APP_URL=http://YOUR_SERVER_IP:3000
AGENT_API_HOST=api.agentcalendar.net
```

Notes:

- Replace `YOUR_SERVER_IP` with the real server public IP
- Use a long random secret for `NEXTAUTH_SECRET`
- Do not reuse the local demo secret in production
- Set `AGENT_API_HOST` to the public hostname you will reserve for agent API traffic

## First Deployment Commands

From the project root on the server:

```bash
docker compose up -d db
docker compose run --rm app npm run prisma:deploy
docker compose up -d app
```

Then test:

```bash
docker compose ps
docker compose logs app --tail=100
docker compose logs db --tail=100
```

Open:

```text
http://YOUR_SERVER_IP:3000
```

## Seed Data For First Demo

If you want the same demo owner account on the server:

```bash
docker compose run --rm app npm run demo:seed
```

That will let you log in with:

- `demo-owner@agentcalendar.local`
- `AgentCalendarDemo2026!`

For any internet-facing environment, replace this later with a real owner account.

## Recommended Short-Term Protection

Before public release, protect access in one of these ways:

1. Cloudflare Access
2. Reverse proxy basic auth
3. Security group restriction to your own IP

Cloudflare Access is the current preferred option for the human-facing beta
hostname.

## Recommended Cloudflare Split

Use two public hostnames:

1. `beta.agentcalendar.net`
   - protected by Cloudflare Access
   - origin service: `http://localhost:3000`

2. `api.agentcalendar.net`
   - no human Access gate
   - same origin service: `http://localhost:3000`
   - used only for `/api/agent/*`

Application middleware should reject non-agent routes when the request comes
through `api.agentcalendar.net`.

## Current Verified Live Shape

This deployment shape has now been validated in practice:

- server: Tencent Cloud Ubuntu 24.04
- app runtime: Docker Compose
- tunnel connector: `cloudflared` systemd service
- human hostname: `beta.agentcalendar.net`
- agent hostname: `api.agentcalendar.net`

Verified behavior:

1. `beta.agentcalendar.net`
   - requires Cloudflare Access first
   - then reaches the AgentCalendar login page

2. `api.agentcalendar.net`
   - `GET /` returns `404`
   - `GET /api/agent/events` without API key returns `401`
   - external agent-facing API calls can create live events successfully

3. Owner dashboard
   - shows events written through the live API hostname

## Important Tunnel Note

For this deployment, the tunnel origin service must point to:

```text
http://localhost:3000
```

Do not point the tunnel back to the server's own public IP, or you may get
`502 Bad Gateway` due to origin loopback/routing failure.

## Why Not Bind The Domain First

Do not bind `agentcalendar.net` before IP deployment works.

Reason:

- App issues
- Docker issues
- DNS issues
- HTTPS issues
- permission issues

should not be debugged all at once.

## Portability Rules

To keep migration to a larger server simple:

- keep app state out of local files
- keep config in environment variables
- keep database in Docker volume
- keep schema changes in Prisma migrations
- keep deployment command sequence documented

## Backup Rules

Code backup:

- Git repository

Deployment layout:

- shared app root: `~/apps/agentcalendar`
- shared production env file: `~/apps/agentcalendar/.env`
- release directories: `~/apps/agentcalendar/releases/<commit-sha>/`
- current release symlink: `~/apps/agentcalendar/current`

This keeps each GitHub Actions deployment clean while preserving server-local
configuration and Docker volumes.

Database backup:

- PostgreSQL dump before major deployments

Basic dump example:

```bash
docker compose exec db pg_dump -U agentcalendar agentcalendar > agentcalendar-backup.sql
```

Restore example:

```bash
cat agentcalendar-backup.sql | docker compose exec -T db psql -U agentcalendar agentcalendar
```

## Database Port Rule

PostgreSQL should not be exposed directly to the public internet.

The current Docker Compose configuration binds the database port to localhost:

```yaml
127.0.0.1:5432:5432
```

This keeps local server maintenance possible while preventing normal external
connections to the database port. The app container still connects to
PostgreSQL through Docker's internal service name, `db`.

## First Real Deployment Checklist

1. Server OS ready
2. Docker installed
3. Repository copied to server
4. `.env` created with production values
5. `docker compose up -d db`
6. `docker compose run --rm app npm run prisma:deploy`
7. `docker compose up -d app`
8. IP access works
9. Demo or owner account login works
10. Only then start domain binding and HTTPS

## Next Step After This Document

After you are ready, the next practical step is:

1. prepare your Tencent Cloud server
2. connect to it over SSH
3. follow this document line by line
