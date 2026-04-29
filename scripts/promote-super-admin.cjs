const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

async function main() {
  const email = (process.argv[2] || process.env.SUPER_ADMIN_EMAIL || "")
    .trim()
    .toLowerCase();

  if (!email) {
    throw new Error("Provide an email: npm run admin:promote -- owner@example.com");
  }

  const user = await prisma.user.update({
    where: { email },
    data: { role: "super_admin" },
    select: {
      id: true,
      email: true,
      role: true
    }
  });

  console.log(JSON.stringify({ user }, null, 2));
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
