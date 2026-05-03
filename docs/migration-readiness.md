# Migration Readiness

This document defines what should already be true before moving AgentCalendar to a larger server.

## Current Migration Position

The project is already on a good path because it uses:

- environment-based configuration
- Docker Compose
- Prisma migrations
- stateless app container
- PostgreSQL as the only persistent data store

That is the right foundation. What matters now is operational discipline.

## What Must Be True Before Any Server Move

1. The code is committed to Git
2. A stable version tag exists
3. The database can be backed up
4. The database can be restored
5. Deployment steps are documented
6. Secrets are stored outside the codebase

## Current Stable Anchor

- Stable branch: `main`
- New work should branch from `main` and merge back after review
- Historical offline MVP tag: `v0.1.0-offline-mvp`

## Migration Assets In This Repository

- Git baseline and tag
- Prisma migration history in `prisma/migrations`
- Docker Compose deployment shape
- Tencent Cloud deployment plan
- Database backup and restore scripts

## Database Backup Rule

Before any major change, at minimum create a PostgreSQL dump.

Use:

```bash
./scripts/backup-db.sh
```

Optional custom output path:

```bash
./scripts/backup-db.sh backups/pre-release.sql
```

## Database Restore Rule

Restore only into a deliberate target environment.

Use:

```bash
./scripts/restore-db.sh backups/pre-release.sql
```

## Recommended Migration Sequence

When moving to a larger server:

1. Commit or tag the current stable code
2. Create a fresh database backup on the old server
3. Copy repository and `.env` to the new server
4. Start PostgreSQL on the new server
5. Run Prisma migrations on the new server
6. Restore the database backup
7. Start the app on the new server
8. Test using IP or temporary access path
9. Switch traffic only after validation

## What Not To Depend On

Do not depend on:

- manual database edits
- local filesystem business data
- undocumented shell history
- memory of past deployment steps

Those are what make server migration fragile.

## Upgrade Trigger Signals

You should start preparing a server upgrade when one or more of these become normal:

- memory pressure is persistent
- disk usage keeps growing without cleanup headroom
- app response slows during normal usage
- PostgreSQL container competes with the app for RAM
- deployment and backup windows become risky

## Operating Rule

From now on, treat every deployment as if the app may need to move later.

That means:

- commit stable work
- tag milestones
- keep secrets in `.env`
- keep backups current
- keep deployment steps written down
