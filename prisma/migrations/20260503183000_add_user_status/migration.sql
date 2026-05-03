CREATE TYPE "UserStatus" AS ENUM ('active', 'disabled');

ALTER TABLE "User"
  ADD COLUMN "status" "UserStatus" NOT NULL DEFAULT 'active';

CREATE INDEX "User_status_idx" ON "User"("status");
