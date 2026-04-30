import { describe, expect, it } from "vitest";
import {
  passwordPolicySummary,
  validatePasswordPolicy
} from "@/lib/password-policy";

describe("password policy", () => {
  it("accepts a password that satisfies the shared owner policy", () => {
    const result = validatePasswordPolicy(
      "ReliablePass2026!",
      "owner@example.com"
    );

    expect(result.ok).toBe(true);
    expect(result.violations).toEqual([]);
  });

  it("reports each missing complexity requirement", () => {
    const result = validatePasswordPolicy("short", "owner@example.com");

    expect(result.ok).toBe(false);
    expect(result.violations).toEqual(
      expect.arrayContaining([
        "too_short",
        "missing_uppercase",
        "missing_number",
        "missing_symbol"
      ])
    );
  });

  it("rejects passwords that include the email local part", () => {
    const result = validatePasswordPolicy(
      "Owner2026!ownername",
      "ownername@example.com"
    );

    expect(result.ok).toBe(false);
    expect(result.violations).toContain("contains_email_local_part");
  });

  it("summarizes the active policy for UI and docs", () => {
    expect(passwordPolicySummary()).toContain("14-128 chars");
  });
});
