import { describe, expect, it } from "vitest";
import { resolveLoginEligibility } from "@/lib/login-policy";

describe("login policy", () => {
  it("rejects unknown or passwordless users without revealing which case happened", () => {
    expect(resolveLoginEligibility(null)).toEqual({
      ok: false,
      reason: "unknown_or_passwordless_user"
    });

    expect(
      resolveLoginEligibility({
        id: "user_1",
        passwordHash: null,
        status: "active"
      })
    ).toEqual({
      ok: false,
      reason: "unknown_or_passwordless_user"
    });
  });

  it("rejects disabled users before password verification", () => {
    expect(
      resolveLoginEligibility({
        id: "user_2",
        passwordHash: "argon2_hash",
        status: "disabled"
      })
    ).toEqual({
      ok: false,
      reason: "account_disabled",
      userId: "user_2"
    });
  });

  it("allows active users with a password hash to continue to password verification", () => {
    const result = resolveLoginEligibility({
      id: "user_3",
      passwordHash: "argon2_hash",
      status: "active"
    });

    expect(result).toEqual({
      ok: true,
      user: {
        id: "user_3",
        passwordHash: "argon2_hash",
        status: "active"
      }
    });
  });
});
