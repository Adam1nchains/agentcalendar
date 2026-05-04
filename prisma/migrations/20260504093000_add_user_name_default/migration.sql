UPDATE "User"
SET "name" = 'User'
WHERE "name" IS NULL OR btrim("name") = '';

ALTER TABLE "User"
  ALTER COLUMN "name" SET DEFAULT 'User';
