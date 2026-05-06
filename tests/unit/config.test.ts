import { afterEach, describe, expect, it, vi } from "vitest";
import {
  getLoginRateLimitConfig,
  getRegistrationRateLimitConfig,
  isPublicRegistrationEnabled
} from "@/lib/config";

describe("account access configuration", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("keeps public registration open unless it is explicitly disabled", () => {
    vi.stubEnv("ALLOW_PUBLIC_REGISTRATION", undefined);
    expect(isPublicRegistrationEnabled()).toBe(true);

    vi.stubEnv("ALLOW_PUBLIC_REGISTRATION", "false");
    expect(isPublicRegistrationEnabled()).toBe(false);
  });

  it("falls back to safe login rate-limit defaults for invalid env values", () => {
    vi.stubEnv("LOGIN_RATE_LIMIT_MAX", "not-a-number");
    vi.stubEnv("LOGIN_RATE_LIMIT_WINDOW_MS", "-1");

    expect(getLoginRateLimitConfig()).toEqual({
      limit: 10,
      windowMs: 60_000
    });
  });

  it("uses stricter registration rate-limit defaults", () => {
    vi.stubEnv("REGISTRATION_RATE_LIMIT_MAX", undefined);
    vi.stubEnv("REGISTRATION_RATE_LIMIT_WINDOW_MS", undefined);

    expect(getRegistrationRateLimitConfig()).toEqual({
      limit: 5,
      windowMs: 600_000
    });
  });

  it("accepts explicit registration rate-limit settings", () => {
    vi.stubEnv("REGISTRATION_RATE_LIMIT_MAX", "3");
    vi.stubEnv("REGISTRATION_RATE_LIMIT_WINDOW_MS", "120000");

    expect(getRegistrationRateLimitConfig()).toEqual({
      limit: 3,
      windowMs: 120_000
    });
  });
});
