-- Convert agent status from access-control states to lifecycle states.
-- Legacy disabled agents should not regain access after the enum migration.
UPDATE "ApiKey"
SET "status" = 'revoked', "revokedAt" = COALESCE("revokedAt", CURRENT_TIMESTAMP)
WHERE "agentId" IN (
  SELECT "id" FROM "Agent" WHERE "status" = 'disabled'
);

ALTER TYPE "AgentStatus" RENAME TO "AgentStatus_old";
CREATE TYPE "AgentStatus" AS ENUM ('dormant', 'active');

ALTER TABLE "Agent" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "Agent"
  ALTER COLUMN "status" TYPE "AgentStatus"
  USING (
    CASE
      WHEN "status"::text = 'active' THEN 'active'::"AgentStatus"
      ELSE 'dormant'::"AgentStatus"
    END
  );
ALTER TABLE "Agent" ALTER COLUMN "status" SET DEFAULT 'dormant';

DROP TYPE "AgentStatus_old";
