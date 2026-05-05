const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

function retentionDays() {
  const raw = Number(process.env.DELETE_RETENTION_DAYS ?? "90");
  return Number.isFinite(raw) && raw >= 1 ? Math.floor(raw) : 90;
}

async function main() {
  const days = retentionDays();
  const cutoff = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

  const deletedNotifications = await prisma.notification.deleteMany({
    where: {
      deletedAt: {
        lt: cutoff
      }
    }
  });

  const deletedEvents = await prisma.event.deleteMany({
    where: {
      deletedAt: {
        lt: cutoff
      }
    }
  });

  console.log(
    JSON.stringify(
      {
        retentionDays: days,
        cutoff: cutoff.toISOString(),
        deletedNotifications: deletedNotifications.count,
        deletedEvents: deletedEvents.count
      },
      null,
      2
    )
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
