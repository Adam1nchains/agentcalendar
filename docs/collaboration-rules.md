# Collaboration Rules

This repository is currently in a closed beta stage. Keep collaboration simple,
safe, and predictable.

## Current Branch Model

- `main`: stable beta branch and deployment branch

Do not push risky or incomplete work directly to `main`.

## Recommended Contribution Flow

For the full contributor onboarding workflow, start with `CONTRIBUTING.md`.
Pull requests now use `.github/pull_request_template.md` so reviewers can see
change type, validation, and deployment impact consistently.
New GitHub issues should use the forms in `.github/ISSUE_TEMPLATE/` so tasks
include expected outcome, acceptance criteria, and risk context before work
starts.

1. Pull the latest repository state
2. Create a short-lived feature branch
3. Make and test your changes locally
4. Open a pull request into `main`
5. Merge only after the change is understandable and deployable

## Deployment Rule

- Pushes to `main` automatically deploy the beta environment
- The beta server is deployed through GitHub Actions
- Do not manually edit production files on the server unless there is an
  emergency
- Treat merges into `main` as deployable changes, not as scratch-space updates

## Server Access Rule

- Collaborators should not need direct Tencent Cloud server access for normal
  development
- Use GitHub for code review and GitHub Actions for deployment
- Keep the deploy SSH key only in GitHub Actions secrets

## Secrets Rule

- Never commit `.env`
- Never commit private keys
- Never paste production secrets into issues or pull requests
- If a secret is exposed, rotate it instead of reusing it

## What To Test Before Merging

At minimum:

- `npm test`
- `npm run build`
- the changed page or flow in the browser
- if touching API behavior, verify the affected route manually

## Beta Product Rule

This project currently prioritizes:

- human web stability
- agent HTTP API reliability
- clean deployment and rollback

Do not expand scope casually during beta unless the change clearly supports one
of those goals.

## When In Doubt

- prefer smaller pull requests
- avoid touching deployment and product logic in the same change
- document any non-obvious behavior in `README.md` or `docs/`
