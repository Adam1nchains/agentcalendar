-- The owner-facing agent lifecycle no longer has disable/enable actions.
-- Preserve old audit rows by folding those legacy actions into update_agent
-- before recreating the PostgreSQL enum without the obsolete values.
UPDATE "AuditLog"
SET "action" = 'update_agent'
WHERE "action" IN ('disable_agent', 'enable_agent');

ALTER TYPE "AuditAction" RENAME TO "AuditAction_old";

CREATE TYPE "AuditAction" AS ENUM (
  'create_event',
  'update_event',
  'delete_event',
  'create_agent',
  'update_agent',
  'delete_agent',
  'rotate_key',
  'revoke_key'
);

ALTER TABLE "AuditLog"
  ALTER COLUMN "action" TYPE "AuditAction"
  USING ("action"::text::"AuditAction");

DROP TYPE "AuditAction_old";
