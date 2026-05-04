import { describe, expect, it } from "vitest";
import { buildDashboardEventWhere } from "@/lib/dashboard-data";

describe("dashboard event filtering", () => {
  it("hides only events that belong to unchecked agent calendars", () => {
    expect(buildDashboardEventWhere("owner-1", ["agent-2"])).toEqual({
      userId: "owner-1",
      deletedAt: null,
      OR: [
        { agentId: { notIn: ["agent-2"] } },
        { agentId: null }
      ]
    });
  });

  it("shows all owner events when every agent calendar is checked by default", () => {
    expect(buildDashboardEventWhere("owner-1", [])).toEqual({
      userId: "owner-1",
      deletedAt: null
    });
  });
});
