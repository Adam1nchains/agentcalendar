# Account Security

This document records the current owner-account security baseline.

## Registration Mode

The current product supports controlled self-service registration:

```env
ALLOW_PUBLIC_REGISTRATION="true"
```

If the test group starts receiving unwanted signups or the team needs to pause
new accounts, set:

```env
ALLOW_PUBLIC_REGISTRATION="false"
```

This disables account creation at the API layer without removing the underlying
registration implementation.

## Registration Bot Protection

Self-service registration supports Cloudflare Turnstile. It is optional in
local development and enforced automatically when the server secret is present.

```env
NEXT_PUBLIC_TURNSTILE_SITE_KEY="..."
TURNSTILE_SECRET_KEY="..."
```

Behavior:

- if `TURNSTILE_SECRET_KEY` is empty, registration skips the Turnstile check
- if `TURNSTILE_SECRET_KEY` is set, `/api/register` rejects missing or invalid
  Turnstile responses
- the client widget is shown when `NEXT_PUBLIC_TURNSTILE_SITE_KEY` is set
- the token is verified server-side against Cloudflare before an account is
  created

This keeps the local demo simple while allowing the live beta to add a standard
bot challenge without changing code.

## Password Policy

The shared password policy lives in:

```text
lib/password-policy.json
```

Current rule:

- 14 to 128 characters
- must include lowercase letters
- must include uppercase letters
- must include a number
- must include a symbol
- must not contain the email local part, such as `alice` from `alice@example.com`

The registration API enforces this policy. The manually issued account generator
also reads the same policy so seeded test accounts remain compatible with the
self-service registration rules.

## Current Authentication Boundary

Current production path:

- credentials login
- Argon2id password hashing
- signed httpOnly session cookie
- login rate limiting
- login success/failure logging
- dedicated registration rate limiting
- optional Cloudflare Turnstile verification for public registration
- self-service registration with a shared password policy
- stable registration error codes with user-friendly UI copy for common failure
  cases such as duplicate email, weak password, invalid fields, Turnstile
  failure, and rate limits
- super-admin account disabling for beta safety and support
- super-admin temporary password reset for account recovery
- Cloudflare Access on the human-facing beta hostname

Current non-goals:

- Google OAuth
- email verification
- email-based password reset
- automated account lockout workflow

These are intentionally deferred until the beta product loop is more stable.

## Super-Admin Recovery Tools

The `/admin` console can disable or restore owner accounts. Disabled accounts
are rejected during sign-in and the failed attempt is written to `LoginLog` with
the `account_disabled` reason.

The `/admin` console can also reset an owner password and reveal a temporary
password once. The temporary password follows the shared password policy. This is
intended for controlled beta recovery, not for broad public launch.

## Next Recommended Account Work

1. Validate live account creation with a small controlled group.
2. Replace temporary admin-issued passwords with email-based password reset
   after outbound email is configured.
3. Add email verification before broad public registration.
4. Consider invite codes if public registration creates noisy traffic despite
   Turnstile and rate limiting.
5. Revisit Google sign-in after the core credentials flow is operationally safe.
