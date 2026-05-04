import { prisma } from "@/lib/prisma";
import { hashApiKey } from "@/lib/agents";

export async function authenticateAgentRequest(request: Request) {
  const authorization = request.headers.get("authorization");

  if (!authorization?.startsWith("Bearer ")) {
    return null;
  }

  const rawKey = authorization.slice("Bearer ".length).trim();

  if (!rawKey) {
    return null;
  }

  const keyHash = hashApiKey(rawKey);

  const apiKey = await prisma.apiKey.findFirst({
    where: {
      keyHash,
      status: "active",
      agent: {
        status: {
          in: ["dormant", "active"]
        }
      }
    },
    select: {
      id: true,
      agentId: true,
      agent: {
        select: {
          id: true,
          userId: true,
          name: true,
          status: true,
          user: {
            select: {
              timezone: true
            }
          }
        }
      }
    }
  });

  if (!apiKey) {
    return null;
  }

  await prisma.apiKey.update({
    where: {
      id: apiKey.id
    },
    data: {
      lastUsedAt: new Date()
    }
  });

  const now = new Date();

  await prisma.agent.update({
    where: {
      id: apiKey.agentId
    },
    data: {
      lastSeenAt: now,
      ...(apiKey.agent.status === "dormant" ? { status: "active" } : {})
    }
  });

  return {
    apiKeyId: apiKey.id,
    agentId: apiKey.agentId,
    userId: apiKey.agent.userId,
    agentName: apiKey.agent.name,
    timezone: apiKey.agent.user.timezone
  };
}
