import { z } from "zod";

const isoDateTime = z.string().datetime({ offset: true });

const eventCancellationSchema = z.enum(["scheduled", "cancelled"]);

const agentEventCreateShape = z.object({
  title: z.string().trim().min(1).max(120),
  description: z.string().trim().max(4000).optional().nullable(),
  startAt: isoDateTime,
  endAt: isoDateTime,
  timezone: z.string().trim().min(1).max(100).optional(),
  externalRef: z.string().trim().max(191).optional().nullable(),
  metadata: z.record(z.string(), z.unknown()).optional().nullable(),
  status: eventCancellationSchema.optional()
});

function validateDateRange(
  value: { startAt?: string; endAt?: string },
  ctx: z.RefinementCtx
) {
  if (value.startAt && value.endAt) {
    if (new Date(value.startAt) >= new Date(value.endAt)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "startAt must be before endAt",
        path: ["endAt"]
      });
    }
  }
}

function validateListDateRange(
  value: { from?: string; to?: string },
  ctx: z.RefinementCtx
) {
  if (value.from && value.to) {
    if (new Date(value.from) >= new Date(value.to)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "from must be before to",
        path: ["to"]
      });
    }
  }
}

export const ownerEventCreateSchema = agentEventCreateShape
  .extend({
    agentId: z.string().trim().max(191).optional().nullable()
  })
  .superRefine(validateDateRange);

export const agentEventCreateSchema = agentEventCreateShape
  .superRefine(validateDateRange);

export const agentEventListQuerySchema = z
  .object({
    from: isoDateTime.optional(),
    to: isoDateTime.optional(),
    externalRef: z.string().trim().max(191).optional()
  })
  .superRefine(validateListDateRange);

export const agentEventUpdateSchema = agentEventCreateShape
  .partial()
  .superRefine(validateDateRange);

export const ownerEventUpdateSchema = agentEventCreateShape
  .extend({
    status: eventCancellationSchema.optional()
  })
  .partial()
  .superRefine(validateDateRange);
