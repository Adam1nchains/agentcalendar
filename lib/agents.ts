import { createHash, randomBytes } from "crypto";
import { prisma } from "@/lib/prisma";

function slugifyAgentName(name: string) {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
}

export async function generateUniqueAgentSlug(userId: string, name: string) {
  const base = slugifyAgentName(name) || "agent";

  const existing = await prisma.agent.findMany({
    where: {
      userId,
      slug: {
        startsWith: base
      }
    },
    select: {
      slug: true
    }
  });

  if (!existing.some((agent) => agent.slug === base)) {
    return base;
  }

  let suffix = 2;

  while (existing.some((agent) => agent.slug === `${base}-${suffix}`)) {
    suffix += 1;
  }

  return `${base}-${suffix}`;
}

export function createApiKeyValue() {
  const secret = randomBytes(24).toString("hex");
  return `ac_live_${secret}`;
}

export function hashApiKey(key: string) {
  return createHash("sha256").update(key).digest("hex");
}

export function keyPrefix(key: string) {
  return key.slice(0, 12);
}
