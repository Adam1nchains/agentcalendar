ALTER TABLE "Event" ADD COLUMN "reminderMinutesBefore" INTEGER;

CREATE TABLE "Notification" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "eventId" TEXT,
    "title" TEXT NOT NULL,
    "body" TEXT,
    "dueAt" TIMESTAMP(3) NOT NULL,
    "readAt" TIMESTAMP(3),
    "deletedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Notification_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "Notification_eventId_dueAt_key" ON "Notification"("eventId", "dueAt");
CREATE INDEX "Notification_userId_dueAt_idx" ON "Notification"("userId", "dueAt");
CREATE INDEX "Notification_userId_readAt_deletedAt_idx" ON "Notification"("userId", "readAt", "deletedAt");
CREATE INDEX "Notification_eventId_idx" ON "Notification"("eventId");

ALTER TABLE "Notification" ADD CONSTRAINT "Notification_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "Event"("id") ON DELETE SET NULL ON UPDATE CASCADE;
