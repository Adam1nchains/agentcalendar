-- Store cancellation as an event attribute instead of treating it as a time status.
ALTER TABLE "Event" ADD COLUMN "cancelledAt" TIMESTAMP(3);

UPDATE "Event"
SET "cancelledAt" = COALESCE("updatedAt", "createdAt")
WHERE "status" = 'cancelled' AND "cancelledAt" IS NULL;
