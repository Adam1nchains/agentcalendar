# GitHub Actions Beta Deployment

This project can deploy the beta environment automatically after a push to
`main`.

## Deployment Shape

- GitHub Actions checks out the latest branch state
- GitHub Actions copies the repository to the Tencent Cloud server
- The server runs the checked-in deployment script
- Docker Compose rebuilds the app and restarts the containers
- The remote script waits for the local health endpoint before reporting success

This keeps the server deployment close to the current validated setup while
removing the manual `rsync` step.

## Workflow File

- `.github/workflows/deploy-beta.yml`

## Server Script

- `scripts/deploy-remote.sh`

The remote script runs:

```bash
docker compose up -d db
docker compose build app
docker compose run --rm app npm run prisma:deploy
docker compose up -d app
curl -fsS http://127.0.0.1:3000/api/agent/health
docker compose ps
```

## Required GitHub Repository Secrets

Add these in GitHub:

- `TENCENT_HOST`
- `TENCENT_USER`
- `TENCENT_SSH_KEY`

Recommended values for the current beta server:

- `TENCENT_HOST`: the public IP of the Tencent Cloud server
- `TENCENT_USER`: the SSH user you use for deployment

`TENCENT_SSH_KEY` should be the private key content used by GitHub Actions to
SSH into the server.

## Recommended Server Preparation

Before enabling the workflow, make sure the server already has:

- Docker installed
- Docker Compose plugin installed
- the project directory at `~/apps/agentcalendar`
- a working `.env` file at `~/apps/agentcalendar/.env`
- Cloudflare Tunnel and Access already configured

## First-Time Setup Notes

Because the workflow syncs files from GitHub, the server does not need to keep
its own git clone of the project.

The workflow copies repository files to the server, then Docker uses
`.dockerignore` to keep non-runtime files out of the build context. The Docker
build intentionally excludes:

- `.git`
- `node_modules`
- `.next`
- `.env`
- local course/report artifacts
- historical dashboard files that were deleted from Git but may still exist on
  the beta server after earlier SCP uploads

This prevents shipping local noise, server secrets, and stale TypeScript files
into the production build. The current SCP upload overwrites files but does not
delete remote files that were removed from Git; if a future refactor deletes
runtime source files, either add a temporary `.dockerignore` guard for known
stale files or move the deploy pipeline to a clean release-directory sync.

## Trigger Rules

Automatic deployment currently runs on:

- push to `main`

You can also trigger the workflow manually from the GitHub Actions tab with
`workflow_dispatch`.

## Suggested Rollout

1. Add the GitHub repository secrets
2. Push a harmless small change to `main`
3. Watch the workflow logs
4. Confirm `https://beta.agentcalendar.net` still opens correctly
5. Confirm `https://api.agentcalendar.net/api/agent/health` returns `ok`
6. Confirm `https://api.agentcalendar.net/api/agent/events` still returns `401`

## Future Upgrade Path

If the project later needs more production discipline, the next upgrade is:

- build Docker images in GitHub Actions
- push them to a registry
- let the server pull versioned images instead of copying files
