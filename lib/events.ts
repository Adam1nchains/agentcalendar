import { z } from "zod";

const isoDateTime = z.string().datetime({ offset: true });

const agentEventCreateShape = z.object({
  title: z.string().trim().min(1).max(120),
  description: z.string().trim().max(4000).optional().nullable(),
  startAt: isoDateTime,
  endAt: isoDateTime,
  timezone: z.string().trim().min(1).max(100).optional(),
  externalRef: z.string().trim().max(191).optional().nullable(),
  metadata: z.record(z.string(), z.unknown()).optional().nullable(),
  status: z.enum(["scheduled", "completed", "cancelled"]).optional()
});

export const ownerEventCreateSchema = agentEventCreateShape.extend({
  agentId: z.string().trim().max(191).optional().nullable()
});

export const agentEventCreateSchema = agentEventCreateShape
  .superRefine((value, ctx) => {
    if (new Date(value.startAt) >= new Date(value.endAt)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "startAt must be before endAt",
        path: ["endAt"]
      });
    }
  });

export const agentEventUpdateSchema = agentEventCreateShape
  .partial()
  .superRefine((value, ctx) => {
    if (value.startAt && value.endAt) {
      if (new Date(value.startAt) >= new Date(value.endAt)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "startAt must be before endAt",
          path: ["endAt"]
        });
      }
    }
  });

export const ownerEventUpdateSchema = agentEventCreateShape
  .extend({
    status: z.enum(["scheduled", "completed", "cancelled"]).optional()
  })
  .partial()
  .superRefine((value, ctx) => {
    if (value.startAt && value.endAt) {
      if (new Date(value.startAt) >= new Date(value.endAt)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "startAt must be before endAt",
          path: ["endAt"]
        });
      }
    }
  });
