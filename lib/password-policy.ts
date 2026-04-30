import policy from "@/lib/password-policy.json";

export type PasswordPolicyViolation =
  | "too_short"
  | "too_long"
  | "missing_lowercase"
  | "missing_uppercase"
  | "missing_number"
  | "missing_symbol"
  | "contains_email_local_part";

export function getPasswordPolicy() {
  return policy;
}

export function validatePasswordPolicy(password: string, email?: string) {
  const violations: PasswordPolicyViolation[] = [];

  if (password.length < policy.minLength) {
    violations.push("too_short");
  }

  if (password.length > policy.maxLength) {
    violations.push("too_long");
  }

  if (policy.requireLowercase && !/[a-z]/.test(password)) {
    violations.push("missing_lowercase");
  }

  if (policy.requireUppercase && !/[A-Z]/.test(password)) {
    violations.push("missing_uppercase");
  }

  if (policy.requireNumber && !/[0-9]/.test(password)) {
    violations.push("missing_number");
  }

  if (policy.requireSymbol && !/[^A-Za-z0-9]/.test(password)) {
    violations.push("missing_symbol");
  }

  const emailLocalPart = email?.split("@")[0]?.trim().toLowerCase();

  if (
    policy.disallowEmailLocalPart &&
    emailLocalPart &&
    emailLocalPart.length >= 3 &&
    password.toLowerCase().includes(emailLocalPart)
  ) {
    violations.push("contains_email_local_part");
  }

  return {
    ok: violations.length === 0,
    violations
  };
}

export function passwordPolicySummary() {
  return `${policy.minLength}-${policy.maxLength} chars with uppercase, lowercase, number, and symbol.`;
}
