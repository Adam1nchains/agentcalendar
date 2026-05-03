import { NextResponse } from "next/server";
import { z } from "zod";
import { createAuditLog } from "@/lib/audit";
import {
  createApiKeyValue,
  generateUniqueAgentSlug,
  hashApiKey,
  keyPrefix
} from "@/lib/agents";
import { getUserSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const inviteAgentSchema = z.object({
  name: z.string().trim().min(2).max(50),
  keyName: z.string().trim().min(2).max(50).optional()
});

export async function POST(request: Request) {
  const session = await getUserSession();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = inviteAgentSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Agent name and key name must be between 2 and 50 characters." },
      { status: 400 }
    );
  }

  const slug = await generateUniqueAgentSlug(session.user.id, parsed.data.name);
  const rawKey = createApiKeyValue();

  const { agent, apiKey } = await prisma.$transaction(async (tx) => {
    const createdAgent = await tx.agent.create({
      data: {
        userId: session.user.id,
        name: parsed.data.name,
        slug
      },
      select: {
        id: true,
        name: true,
        slug: true,
        status: true
      }
    });

    const createdKey = await tx.apiKey.create({
      data: {
        agentId: createdAgent.id,
        name: parsed.data.keyName ?? "Primary integration key",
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

    return {
      agent: createdAgent,
      apiKey: createdKey
    };
  });

  await createAuditLog({
    userId: session.user.id,
    agentId: agent.id,
    actorType: "human",
    actorId: session.user.id,
    action: "create_agent",
    targetType: "agent",
    targetId: agent.id,
    payload: {
      name: agent.name,
      slug: agent.slug,
      source: "invite_agent"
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
      keyPrefix: apiKey.keyPrefix,
      source: "invite_agent"
    }
  });

  return NextResponse.json(
    {
      agent,
      apiKey: {
        ...apiKey,
        value: rawKey
      }
    },
    { status: 201 }
  );
}
