import { describe, expect, it, vi } from "vitest";
import { applyRateLimit, rateLimitHeaders } from "@/lib/rate-limit";

function requestForIp(ip: string) {
  return new Request("https://api.agentcalendar.net/api/agent/events", {
    headers: {
      "x-forwarded-for": ip
    }
  });
}

describe("rate limit", () => {
  it("allows requests up to the configured limit and then blocks", () => {
    const key = `unit-${crypto.randomUUID()}`;
    const options = { key, limit: 2, windowMs: 60_000 };

    const first = applyRateLimit({ ...options, request: requestForIp("203.0.113.10") });
    const second = applyRateLimit({ ...options, request: requestForIp("203.0.113.10") });
    const third = applyRateLimit({ ...options, request: requestForIp("203.0.113.10") });

    expect(first.ok).toBe(true);
    expect(second.ok).toBe(true);
    expect(third.ok).toBe(false);
    expect(third.remaining).toBe(0);
  });

  it("resets a client bucket after the time window", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-03-12T00:00:00.000Z"));

    const key = `unit-${crypto.randomUUID()}`;
    const options = { key, limit: 1, windowMs: 1_000 };

    expect(applyRateLimit({ ...options, request: requestForIp("203.0.113.20") }).ok).toBe(true);
    expect(applyRateLimit({ ...options, request: requestForIp("203.0.113.20") }).ok).toBe(false);

    vi.setSystemTime(new Date("2026-03-12T00:00:01.001Z"));

    expect(applyRateLimit({ ...options, request: requestForIp("203.0.113.20") }).ok).toBe(true);

    vi.useRealTimers();
  });

  it("returns standard rate limit headers", () => {
    const result = applyRateLimit({
      key: `unit-${crypto.randomUUID()}`,
      request: requestForIp("203.0.113.30"),
      limit: 5,
      windowMs: 60_000
    });

    expect(rateLimitHeaders(result)).toMatchObject({
      "X-RateLimit-Limit": "5",
      "X-RateLimit-Remaining": "4"
    });
  });
});
