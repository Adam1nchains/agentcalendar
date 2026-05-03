import { describe, expect, it } from "vitest";
import { createApiKeyValue, hashApiKey, keyPrefix } from "@/lib/agents";

describe("agent API keys", () => {
  it("creates live API keys with the expected public prefix and entropy length", () => {
    const key = createApiKeyValue();

    expect(key).toMatch(/^ac_live_[0-9a-f]{48}$/);
  });

  it("hashes API keys with a stable SHA-256 digest", () => {
    expect(hashApiKey("ac_live_test_key")).toBe(
      "ef58abbffd3f89d838f1cfda341e3eb71feee3e5c3aa53edbd6185cd3bb84aec"
    );
  });

  it("stores only a short key prefix for owner-facing identification", () => {
    expect(keyPrefix("ac_live_1234567890abcdef")).toBe("ac_live_1234");
  });
});
