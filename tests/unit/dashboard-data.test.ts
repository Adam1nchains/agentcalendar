import { describe, expect, it } from "vitest";
import { buildDashboardEventWhere } from "@/lib/dashboard-data";

describe("dashboard event filtering", () => {
  it("keeps owner-created personal events visible when filtering agent calendars", () => {
    expect(buildDashboardEventWhere("owner-1", ["agent-1"], true)).toEqual({
      userId: "owner-1",
      deletedAt: null,
      OR: [
        { agentId: { in: ["agent-1"] } },
        { agentId: null }
      ]
    });
  });

  it("shows only owner-created personal events when all agent calendars are unchecked", () => {
    expect(buildDashboardEventWhere("owner-1", [], true)).toEqual({
      userId: "owner-1",
      deletedAt: null,
      OR: [{ agentId: null }]
    });
  });

  it("shows all owner events when no agent calendar filter is active", () => {
    expect(buildDashboardEventWhere("owner-1", [])).toEqual({
      userId: "owner-1",
      deletedAt: null
    });
  });
});
