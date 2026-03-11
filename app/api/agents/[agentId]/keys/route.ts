import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { createAuditLog } from "@/lib/audit";
import { createApiKeyValue, hashApiKey, keyPrefix } from "@/lib/agents";
import { getUserSession } from "@/lib/auth";

const createKeySchema = z.object({
  name: z.string().trim().min(2).max(50)
});

type RouteContext = {
  params: Promise<{
    agentId: string;
  }>;
};

export async function POST(request: Request, context: RouteContext) {
  const session = await getUserSession();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { agentId } = await context.params;
  const body = await request.json().catch(() => null);
  const parsed = createKeySchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Key name must be between 2 and 50 characters." },
      { status: 400 }
    );
  }

  const agent = await prisma.agent.findFirst({
    where: {
      id: agentId,
      userId: session.user.id
    },
    select: {
      id: true,
      userId: true,
      status: true
    }
  });

  if (!agent) {
    return NextResponse.json({ error: "Agent not found." }, { status: 404 });
  }

  if (agent.status !== "active") {
    return NextResponse.json(
      { error: "Only active agents can receive new API keys." },
      { status: 409 }
    );
  }

  const rawKey = createApiKeyValue();

  const apiKey = await prisma.apiKey.create({
    data: {
      agentId: agent.id,
      name: parsed.data.name,
      keyPrefix: keyPrefix(rawKey),
      keyHash: hashApiKey(rawKey)
    },
    select: {
      id: true,
      name: true,
      keyPrefix: true,
      createdAt: true
    }
  });

  await createAuditLog({
    userId: session.user.id,
    agentId: agent.id,
    actorType: "human",
    actorId: session.user.id,
    action: "rotate_key",
    targetType: "api_key",
    targetId: apiKey.id,
    payload: {
      name: apiKey.name,
      keyPrefix: apiKey.keyPrefix
    }
  });

  return NextResponse.json(
    {
      apiKey: {
        ...apiKey,
        value: rawKey
      }
    },
    { status: 201 }
  );
}
