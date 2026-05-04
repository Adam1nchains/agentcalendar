const { PrismaClient } = require("@prisma/client");
const argon2 = require("argon2");
const { randomBytes } = require("crypto");
const passwordPolicy = require("../lib/password-policy.json");

const prisma = new PrismaClient();
const TIMEZONE = process.env.BETA_USER_TIMEZONE || "Asia/Singapore";
const COUNT = 5;

function randomToken(size = 6) {
  return randomBytes(size).toString("hex");
}

function randomPassword() {
  const randomSize = Math.max(12, Math.ceil(passwordPolicy.minLength / 2));
  return `Ac!${randomToken(randomSize)}9Z`;
}

async function main() {
  const issued = [];

  for (let index = 0; index < COUNT; index += 1) {
    const email = `beta-${randomToken(4)}@agentcalendar.local`;
    const password = randomPassword();
    const passwordHash = await argon2.hash(password);

    const user = await prisma.user.create({
      data: {
        name: "User",
        email,
        passwordHash,
        timezone: TIMEZONE
      },
      select: {
        id: true,
        name: true,
        email: true,
        timezone: true
      }
    });

    issued.push({
      email: user.email,
      name: user.name,
      password,
      timezone: user.timezone
    });
  }

  console.log(JSON.stringify({ users: issued }, null, 2));
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
