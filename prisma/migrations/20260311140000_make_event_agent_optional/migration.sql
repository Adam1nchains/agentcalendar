-- Make agent assignment optional so owner-only personal events are allowed.
ALTER TABLE "Event" DROP CONSTRAINT "Event_agentId_fkey";

ALTER TABLE "Event"
  ALTER COLUMN "agentId" DROP NOT NULL;

ALTER TABLE "Event"
  ADD CONSTRAINT "Event_agentId_fkey"
  FOREIGN KEY ("agentId") REFERENCES "Agent"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;
