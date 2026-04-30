# Account Security

This document records the current owner-account security baseline.

## Registration Mode

Production beta should continue to run with:

```env
ALLOW_PUBLIC_REGISTRATION="false"
```

Owner accounts are issued manually during closed beta. Public registration should
not be opened until email verification, password recovery, abuse controls, and
operational support workflows are designed.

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

The registration API enforces this policy. The closed-beta user generator also
reads the same policy so manually issued test accounts remain compatible with
future registration rules.

## Current Authentication Boundary

Current production path:

- credentials login
- Argon2id password hashing
- signed httpOnly session cookie
- login rate limiting
- login success/failure logging
- Cloudflare Access on the human-facing beta hostname

Current non-goals:

- public self-service signup
- Google OAuth
- email verification
- password reset
- account lockout workflow

These are intentionally deferred until the beta product loop is more stable.

## Next Recommended Account Work

1. Add password reset only after outbound email is configured.
2. Add email verification before public registration.
3. Add a super-admin user management screen before disabling or resetting users.
4. Revisit Google sign-in after the core credentials flow is operationally safe.
