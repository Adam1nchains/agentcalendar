const { PrismaClient } = require("@prisma/client");
const argon2 = require("argon2");

const prisma = new PrismaClient();

const DEMO_EMAIL = "demo-owner@agentcalendar.local";
const DEMO_PASSWORD = "AgentCalendarDemo2026!";
const DEMO_TIMEZONE = "Asia/Singapore";

function atHour(baseDate, dayOffset, hour, minute) {
  const value = new Date(baseDate);
  value.setDate(baseDate.getDate() + dayOffset);
  value.setHours(hour, minute, 0, 0);
  return value;
}

async function main() {
  const passwordHash = await argon2.hash(DEMO_PASSWORD);

  const user = await prisma.user.upsert({
    where: { email: DEMO_EMAIL },
    update: {
      name: "User",
      passwordHash,
      timezone: DEMO_TIMEZONE
    },
    create: {
      name: "User",
      email: DEMO_EMAIL,
      passwordHash,
      timezone: DEMO_TIMEZONE
    }
  });

  const agent = await prisma.agent.upsert({
    where: {
      userId_slug: {
        userId: user.id,
        slug: "openclaw"
      }
    },
    update: {
      name: "openclaw",
      status: "active"
    },
    create: {
      userId: user.id,
      name: "openclaw",
      slug: "openclaw",
      status: "active"
    }
  });

  const existingDemoEvents = await prisma.event.count({
    where: {
      userId: user.id,
      externalRef: {
        startsWith: "demo-"
      }
    }
  });

  if (existingDemoEvents === 0) {
    const now = new Date();
    const scheduledStart = atHour(now, 1, 9, 30);
    const scheduledEnd = atHour(now, 1, 10, 30);
    const reviewStart = atHour(now, 2, 14, 0);
    const reviewEnd = atHour(now, 2, 15, 0);
    const completedStart = atHour(now, -1, 11, 0);
    const completedEnd = atHour(now, -1, 12, 0);

    await prisma.event.createMany({
      data: [
        {
          userId: user.id,
          agentId: agent.id,
          title: "Prepare quarterly planning draft",
          description: "Demo scheduled item created for offline acceptance.",
          status: "scheduled",
          startAt: scheduledStart,
          endAt: scheduledEnd,
          timezone: DEMO_TIMEZONE,
          source: "agent",
          externalRef: "demo-scheduled-1",
          metadataJson: { priority: "high", source: "seed-demo" }
        },
        {
          userId: user.id,
          agentId: agent.id,
          title: "Owner review checkpoint",
          description: "Demo review slot for checking the visual calendar.",
          status: "scheduled",
          startAt: reviewStart,
          endAt: reviewEnd,
          timezone: DEMO_TIMEZONE,
          source: "human",
          externalRef: "demo-scheduled-2",
          metadataJson: { priority: "medium", source: "seed-demo" }
        },
        {
          userId: user.id,
          agentId: agent.id,
          title: "Archive previous draft",
          description: "Completed demo item for validating closed-event sections.",
          status: "completed",
          startAt: completedStart,
          endAt: completedEnd,
          timezone: DEMO_TIMEZONE,
          source: "agent",
          externalRef: "demo-completed-1",
          metadataJson: { priority: "low", source: "seed-demo" }
        }
      ]
    });
  }

  console.log(`Demo owner email: ${DEMO_EMAIL}`);
  console.log(`Demo owner password: ${DEMO_PASSWORD}`);
  console.log(`Demo agent: ${agent.name}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
