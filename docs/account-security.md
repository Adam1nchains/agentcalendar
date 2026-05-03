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
- registration rate limiting
- self-service registration with a shared password policy
- stable registration error codes with user-friendly UI copy for common failure
  cases such as duplicate email, weak password, invalid fields, and rate limits
- Cloudflare Access on the human-facing beta hostname

Current non-goals:

- Google OAuth
- email verification
- password reset
- account lockout workflow

These are intentionally deferred until the beta product loop is more stable.

## Next Recommended Account Work

1. Validate live account creation with a small controlled group.
2. Add password reset only after outbound email is configured.
3. Add email verification before broad public registration.
4. Add a super-admin user management screen before disabling or resetting users.
5. Revisit Google sign-in after the core credentials flow is operationally safe.
