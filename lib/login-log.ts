import { LoginOutcome } from "@prisma/client";
import { prisma } from "@/lib/prisma";

type LoginLogInput = {
  request: Request;
  email: string;
  outcome: LoginOutcome;
  reason?: string;
  userId?: string;
};

function getClientIp(request: Request) {
  const forwardedFor = request.headers.get("x-forwarded-for");

  if (forwardedFor) {
    return forwardedFor.split(",")[0]?.trim() || "unknown";
  }

  const realIp = request.headers.get("x-real-ip");
  const connectingIp = request.headers.get("cf-connecting-ip");
  return realIp?.trim() || connectingIp?.trim() || "unknown";
}

export async function createLoginLog(input: LoginLogInput) {
  const email = input.email.trim().toLowerCase() || "unknown";

  try {
    await prisma.loginLog.create({
      data: {
        userId: input.userId,
        email,
        outcome: input.outcome,
        reason: input.reason,
        ipAddress: getClientIp(input.request),
        userAgent: input.request.headers.get("user-agent")?.slice(0, 512)
      }
    });
  } catch (error) {
    console.error("Failed to create login log", error);
  }
}
