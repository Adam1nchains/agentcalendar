import { AuditAction, ActorType, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

type AuditInput = {
  userId: string;
  agentId?: string;
  actorType: ActorType;
  actorId: string;
  action: AuditAction;
  targetType: string;
  targetId: string;
  payload?: Prisma.InputJsonValue;
};

export async function createAuditLog(input: AuditInput) {
  await prisma.auditLog.create({
    data: {
      userId: input.userId,
      agentId: input.agentId,
      actorType: input.actorType,
      actorId: input.actorId,
      action: input.action,
      targetType: input.targetType,
      targetId: input.targetId,
      payloadJson: input.payload
    }
  });
}
