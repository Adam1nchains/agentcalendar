export type LoginPolicyUser = {
  id: string;
  passwordHash: string | null;
  status: string;
} | null;

export type LoginEligibility =
  | {
      ok: true;
      user: {
        id: string;
        passwordHash: string;
        status: string;
      };
    }
  | {
      ok: false;
      reason: "unknown_or_passwordless_user" | "account_disabled";
      userId?: string;
    };

export function resolveLoginEligibility(
  user: LoginPolicyUser | undefined
): LoginEligibility {
  if (!user?.passwordHash) {
    return {
      ok: false,
      reason: "unknown_or_passwordless_user"
    };
  }

  if (user.status === "disabled") {
    return {
      ok: false,
      reason: "account_disabled",
      userId: user.id
    };
  }

  return {
    ok: true,
    user: {
      ...user,
      passwordHash: user.passwordHash
    }
  };
}
