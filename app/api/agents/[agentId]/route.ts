import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { createAuditLog } from "@/lib/audit";
import { getUserSession } from "@/lib/auth";

const updateAgentSchema = z.object({
  status: z.enum(["active", "disabled"])
});

type RouteContext = {
  params: Promise<{
    agentId: string;
  }>;
};

export async function PATCH(request: Request, context: RouteContext) {
  const session = await getUserSession();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { agentId } = await context.params;
  const body = await request.json().catch(() => null);
  const parsed = updateAgentSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Agent status must be active or disabled." },
      { status: 400 }
    );
  }

  const existing = await prisma.agent.findFirst({
    where: {
      id: agentId,
      userId: session.user.id
    },
    select: {
      id: true,
      status: true,
      name: true
    }
  });

  if (!existing) {
    return NextResponse.json({ error: "Agent not found." }, { status: 404 });
  }

  if (existing.status === parsed.data.status) {
    return NextResponse.json({
      agent: {
        id: existing.id,
        status: existing.status
      }
    });
  }

  const agent = await prisma.agent.update({
    where: {
      id: existing.id
    },
    data: {
      status: parsed.data.status
    },
    select: {
      id: true,
      status: true
    }
  });

  await createAuditLog({
    userId: session.user.id,
    agentId: agent.id,
    actorType: "human",
    actorId: session.user.id,
    action: agent.status === "active" ? "enable_agent" : "disable_agent",
    targetType: "agent",
    targetId: agent.id,
    payload: {
      name: existing.name,
      status: agent.status
    }
  });

  return NextResponse.json({ agent });
}

export async function DELETE(_request: Request, context: RouteContext) {
  const session = await getUserSession();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { agentId } = await context.params;

  const existing = await prisma.agent.findFirst({
    where: {
      id: agentId,
      userId: session.user.id
    },
    select: {
      id: true,
      name: true,
      slug: true,
      _count: {
        select: {
          apiKeys: true,
          events: true
        }
      }
    }
  });

  if (!existing) {
    return NextResponse.json({ error: "Agent not found." }, { status: 404 });
  }

  await prisma.$transaction(async (tx) => {
    await tx.event.updateMany({
      where: {
        agentId: existing.id,
        userId: session.user.id
      },
      data: {
        agentId: null
      }
    });

    await tx.apiKey.deleteMany({
      where: {
        agentId: existing.id
      }
    });

    await tx.auditLog.create({
      data: {
        userId: session.user.id,
        agentId: existing.id,
        actorType: "human",
        actorId: session.user.id,
        action: "delete_agent",
        targetType: "agent",
        targetId: existing.id,
        payloadJson: {
          name: existing.name,
          slug: existing.slug,
          operation: "delete_agent",
          deletedApiKeys: existing._count.apiKeys,
          detachedEvents: existing._count.events
        }
      }
    });

    await tx.agent.delete({
      where: {
        id: existing.id
      }
    });
  });

  return NextResponse.json({
    deleted: true,
    agentId: existing.id
  });
}
