-- Event state is derived from startAt/endAt. Events are either present or soft-deleted.
ALTER TABLE "Event" DROP COLUMN IF EXISTS "cancelledAt";
ALTER TABLE "Event" DROP COLUMN IF EXISTS "status";
DROP TYPE IF EXISTS "EventStatus";
