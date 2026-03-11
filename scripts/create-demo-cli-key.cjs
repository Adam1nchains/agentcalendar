const { PrismaClient } = require("@prisma/client");
const { createHash, randomBytes } = require("crypto");

const prisma = new PrismaClient();

function createApiKeyValue() {
  return `ac_live_${randomBytes(24).toString("hex")}`;
}

function hashApiKey(key) {
  return createHash("sha256").update(key).digest("hex");
}

function keyPrefix(key) {
  return key.slice(0, 12);
}

async function main() {
  const user = await prisma.user.findUnique({
    where: { email: "demo-owner@agentcalendar.local" },
    include: { agents: true }
  });

  if (!user) {
    throw new Error("Demo owner not found.");
  }

  const agent = user.agents.find((item) => item.slug === "openclaw");

  if (!agent) {
    throw new Error("Demo agent openclaw not found.");
  }

  const rawKey = createApiKeyValue();

  await prisma.apiKey.create({
    data: {
      agentId: agent.id,
      name: "CLI demo key",
      keyPrefix: keyPrefix(rawKey),
      keyHash: hashApiKey(rawKey),
      status: "active"
    }
  });

  console.log(rawKey);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
