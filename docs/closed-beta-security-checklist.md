# Closed Beta Security Checklist

This is the minimum security bar if the current MVP is temporarily run as a
small closed beta instead of controlled self-service registration.

## Status Judgment

Current target:

- small private beta
- pre-issued owner accounts
- public registration paused with the environment kill switch

Current non-target:

- open public launch
- anonymous traffic at scale
- high-risk production environment

## Minimum Requirements Before Exposure

1. Public registration disabled with `ALLOW_PUBLIC_REGISTRATION="false"`
2. Only pre-issued test accounts allowed
3. HTTPS enabled
4. Site access protected by an outer gate
5. Strong `NEXTAUTH_SECRET`
6. Database backups working
7. Basic app-level rate limiting enabled

## Outer Gate

Use at least one of these before letting the internet reach the app:

1. Cloudflare Access
2. reverse proxy basic auth
3. strict source IP allowlist

For your case, Cloudflare Access is the preferred path.

## Account Rules

- do not reuse demo credentials in real internet testing
- issue only a small number of test accounts
- rotate or delete beta accounts after the test phase
- do not put plaintext passwords into the repository
- manually issued passwords must satisfy `lib/password-policy.json`

## Required Environment Rules

- `ALLOW_PUBLIC_REGISTRATION="false"` if you intentionally want closed mode
- strong random `NEXTAUTH_SECRET`
- do not expose `.env`
- do not reuse local development secrets on the server

## App-Level Protections Now Present

- password hashes stored instead of plaintext
- signed httpOnly session cookie
- API keys stored by hash
- agent keys can be revoked
- public registration can be disabled with an environment switch
- login and agent API rate limiting
- login success/failure history is recorded
- `owner` and `super_admin` roles are separated
- super admin visibility is read-only in the first version
- registration enforces the shared password policy

## Still Not Enough For Public Launch

This MVP still does not qualify as hardened public infrastructure.

Reasons:

- rate limiting is in-memory and single-instance only
- no WAF policy has been configured yet
- no account lockout flow
- no SIEM or alerting
- no advanced abuse detection

## Minimum Launch Sequence

1. deploy by server IP first
2. verify login works over HTTPS
3. verify registration is closed
4. verify only the issued beta users can sign in
5. add outer gate
6. only then invite testers

## Practical Conclusion

If you deploy this MVP with:

- closed registration
- Cloudflare Access
- HTTPS
- strong secrets
- limited beta accounts

then it is reasonable for a small controlled beta.

If you skip those protections and expose the app directly to the public internet,
that is not a responsible launch shape.

## Current Beta State

The project has now reached this state:

- human web is live behind Cloudflare Access
- agent API is live on a separate hostname
- public registration is closed
- beta users are pre-issued manually
- agent-facing HTTP API has been verified on the live hostname
- owner login history is available on the audit page
- a minimal super admin console exists for platform-level visibility, account
  disable/restore, and temporary password reset

That is a reasonable closed-beta posture.

It is still not the right posture for an unrestricted public launch.
