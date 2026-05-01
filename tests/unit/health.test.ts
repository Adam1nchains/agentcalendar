import { describe, expect, it } from "vitest";
import { buildHealthPayload } from "@/lib/health";

describe("health payload", () => {
  it("reports ok when the database check passes", () => {
    const payload = buildHealthPayload({
      databaseOk: true,
      now: new Date("2026-05-01T00:00:00.000Z")
    });

    expect(payload).toEqual({
      service: "agentcalendar",
      status: "ok",
      timestamp: "2026-05-01T00:00:00.000Z",
      checks: {
        database: {
          status: "ok"
        }
      }
    });
  });

  it("reports degraded when the database check fails", () => {
    const payload = buildHealthPayload({
      databaseOk: false,
      now: new Date("2026-05-01T00:00:00.000Z")
    });

    expect(payload.status).toBe("degraded");
    expect(payload.checks.database.status).toBe("degraded");
  });
});
