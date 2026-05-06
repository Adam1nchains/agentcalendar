import { afterEach, describe, expect, it, vi } from "vitest";
import { isTurnstileConfigured, verifyTurnstileToken } from "@/lib/turnstile";

describe("turnstile verification", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("skips verification when no server secret is configured", async () => {
    vi.stubEnv("TURNSTILE_SECRET_KEY", undefined);

    await expect(verifyTurnstileToken(undefined)).resolves.toMatchObject({
      ok: true,
      skipped: true
    });
    expect(isTurnstileConfigured()).toBe(false);
  });

  it("rejects missing tokens when a server secret is configured", async () => {
    vi.stubEnv("TURNSTILE_SECRET_KEY", "secret");

    await expect(verifyTurnstileToken("")).resolves.toMatchObject({
      ok: false,
      skipped: false,
      errorCodes: ["missing-input-response"]
    });
    expect(isTurnstileConfigured()).toBe(true);
  });

  it("accepts successful Cloudflare verification responses", async () => {
    vi.stubEnv("TURNSTILE_SECRET_KEY", "secret");
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        Response.json({
          success: true
        })
      )
    );

    await expect(verifyTurnstileToken("token")).resolves.toMatchObject({
      ok: true,
      skipped: false
    });
  });

  it("rejects failed Cloudflare verification responses", async () => {
    vi.stubEnv("TURNSTILE_SECRET_KEY", "secret");
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        Response.json({
          success: false,
          "error-codes": ["invalid-input-response"]
        })
      )
    );

    await expect(verifyTurnstileToken("token")).resolves.toMatchObject({
      ok: false,
      skipped: false,
      errorCodes: ["invalid-input-response"]
    });
  });
});
