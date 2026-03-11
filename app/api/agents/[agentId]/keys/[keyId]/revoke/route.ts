import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createAuditLog } from "@/lib/audit";
import { getUserSession } from "@/lib/auth";

type RouteContext = {
  params: Promise<{
    agentId: string;
    keyId: string;
  }>;
};

export async function POST(_request: Request, context: RouteContext) {
  const session = await getUserSession();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { agentId, keyId } = await context.params;
  const apiKey = await prisma.apiKey.findFirst({
    where: {
      id: keyId,
      agentId,
      agent: {
        userId: session.user.id
      }
    },
    select: {
      id: true,
      name: true,
      keyPrefix: true,
      status: true,
      agentId: true
    }
  });

  if (!apiKey) {
    return NextResponse.json({ error: "API key not found." }, { status: 404 });
  }

  if (apiKey.status === "revoked") {
    return NextResponse.json({
      apiKey: {
        id: apiKey.id,
        status: apiKey.status
      }
    });
  }

  const updated = await prisma.apiKey.update({
    where: {
      id: apiKey.id
    },
    data: {
      status: "revoked",
      revokedAt: new Date()
    },
    select: {
      id: true,
      status: true
    }
  });

  await createAuditLog({
    userId: session.user.id,
    agentId: apiKey.agentId,
    actorType: "human",
    actorId: session.user.id,
    action: "revoke_key",
    targetType: "api_key",
    targetId: apiKey.id,
    payload: {
      name: apiKey.name,
      keyPrefix: apiKey.keyPrefix
    }
  });

  return NextResponse.json({ apiKey: updated });
}
