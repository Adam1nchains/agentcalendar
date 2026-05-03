# Git Basics For This Project

This repository now has a stable live beta branch and historical milestone tags.

## Current Structure

- Stable branch: `main`
- New work should be done on short-lived `codex/...` feature branches
- Historical offline MVP tag: `v0.1.0-offline-mvp`

## Commands You Will Actually Use

Check current status:

```bash
git status
```

See which branch you are on:

```bash
git branch --show-current
```

See recent commits:

```bash
git log --oneline --decorate -n 10
```

See saved version tags:

```bash
git tag
```

## Save Your Current Work

When you finish a stable piece of work:

```bash
git add .
git commit -m "describe the change briefly"
```

Example:

```bash
git commit -m "refine dashboard calendar layout"
```

## Switch Between Stable And Development

Go back to the stable branch:

```bash
git checkout main
```

Return to the active development branch:

```bash
git checkout -b codex/my-feature
```

## Inspect The Historical Offline MVP Baseline

If you only want to inspect the MVP baseline:

```bash
git checkout v0.1.0-offline-mvp
```

If you want to continue normal development after that:

```bash
git checkout -b codex/my-feature
```

## Safe Working Rule

- Do new work on short-lived `codex/...` branches
- Keep `main` as the stable beta branch
- Create a commit whenever a feature becomes stable
- Create a new tag for major milestones

## Do Not Do These Blindly

Avoid these unless you understand exactly why:

- `git reset --hard`
- `git checkout -- <file>`
- `git clean -fd`

Those commands can destroy local work.

## Simple Mental Model

- `git status`: what changed
- `git add .`: prepare changes
- `git commit -m "...": save a checkpoint
- `git checkout <branch>`: move to another timeline
- `git tag`: list milestone snapshots
