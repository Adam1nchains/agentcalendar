import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { createAuditLog } from "@/lib/audit";
import { generateUniqueAgentSlug } from "@/lib/agents";
import { getUserSession } from "@/lib/auth";

const createAgentSchema = z.object({
  name: z.string().trim().min(2).max(50)
});

export async function POST(request: Request) {
  const session = await getUserSession();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = createAgentSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Agent name must be between 2 and 50 characters." },
      { status: 400 }
    );
  }

  const slug = await generateUniqueAgentSlug(session.user.id, parsed.data.name);

  const agent = await prisma.agent.create({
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
      slug: agent.slug
    }
  });

  return NextResponse.json({ agent }, { status: 201 });
}
