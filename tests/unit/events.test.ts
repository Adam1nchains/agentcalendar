import { describe, expect, it } from "vitest";
import {
  agentEventCreateSchema,
  agentEventListQuerySchema,
  agentEventUpdateSchema,
  ownerEventCreateSchema
} from "@/lib/events";

const validEvent = {
  title: "Prepare beta demo",
  description: "Create a concise owner-visible plan.",
  startAt: "2026-03-12T09:00:00+08:00",
  endAt: "2026-03-12T10:00:00+08:00",
  timezone: "Asia/Singapore",
  externalRef: "openclaw-demo-001",
  metadata: { source: "test" }
};

describe("event schemas", () => {
  it("accepts a valid agent event payload", () => {
    expect(agentEventCreateSchema.safeParse(validEvent).success).toBe(true);
  });

  it("requires ISO-8601 datetimes with timezone offsets", () => {
    const result = agentEventCreateSchema.safeParse({
      ...validEvent,
      startAt: "2026-03-12T09:00:00"
    });

    expect(result.success).toBe(false);
  });

  it("rejects agent events whose end time is not after the start time", () => {
    const result = agentEventCreateSchema.safeParse({
      ...validEvent,
      endAt: "2026-03-12T08:30:00+08:00"
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe("startAt must be before endAt");
    }
  });

  it("applies the same date-range rule to human owner-created events", () => {
    const result = ownerEventCreateSchema.safeParse({
      ...validEvent,
      agentId: null,
      endAt: "2026-03-12T09:00:00+08:00"
    });

    expect(result.success).toBe(false);
  });

  it("allows supported owner reminder options and rejects arbitrary values", () => {
    expect(
      ownerEventCreateSchema.safeParse({
        ...validEvent,
        agentId: null,
        reminderMinutesBefore: 15
      }).success
    ).toBe(true);

    expect(
      ownerEventCreateSchema.safeParse({
        ...validEvent,
        agentId: null,
        reminderMinutesBefore: 7
      }).success
    ).toBe(false);
  });

  it("allows partial updates but validates the range when both dates are present", () => {
    expect(agentEventUpdateSchema.safeParse({ title: "Retitled" }).success).toBe(true);
    expect(
      agentEventUpdateSchema.safeParse({
        startAt: "2026-03-12T11:00:00+08:00",
        endAt: "2026-03-12T10:00:00+08:00"
      }).success
    ).toBe(false);
  });

  it("validates agent event list query ranges before routes build Prisma dates", () => {
    expect(
      agentEventListQuerySchema.safeParse({
        from: "2026-03-12T09:00:00+08:00",
        to: "2026-03-12T11:00:00+08:00",
        externalRef: "openclaw-demo-001"
      }).success
    ).toBe(true);

    expect(
      agentEventListQuerySchema.safeParse({
        from: "not-a-date"
      }).success
    ).toBe(false);

    const reversed = agentEventListQuerySchema.safeParse({
      from: "2026-03-12T11:00:00+08:00",
      to: "2026-03-12T09:00:00+08:00"
    });

    expect(reversed.success).toBe(false);
    if (!reversed.success) {
      expect(reversed.error.issues[0]?.message).toBe("from must be before to");
    }
  });
});
