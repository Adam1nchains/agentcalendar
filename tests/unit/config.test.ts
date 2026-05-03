import { afterEach, describe, expect, it, vi } from "vitest";
import {
  getLoginRateLimitConfig,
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
});
