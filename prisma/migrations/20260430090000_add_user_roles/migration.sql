-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('owner', 'super_admin');

-- AlterTable
ALTER TABLE "User" ADD COLUMN "role" "UserRole" NOT NULL DEFAULT 'owner';
