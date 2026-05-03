import { NextResponse } from "next/server";
import { z } from "zod";
import { getUserSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { hashPassword, verifyPassword } from "@/lib/password";
import { validatePasswordPolicy } from "@/lib/password-policy";
import { getLoginRateLimitConfig } from "@/lib/config";
import { applyRateLimit, rateLimitHeaders } from "@/lib/rate-limit";

const passwordSchema = z.object({
  currentPassword: z.string().min(1).max(256),
  newPassword: z.string().min(1).max(256)
});

export async function PATCH(request: Request) {
  const session = await getUserSession();

  if (!session?.user?.id) {
    return NextResponse.json(
      { code: "unauthorized", error: "Sign in required." },
      { status: 401 }
    );
  }

  const rateLimit = applyRateLimit({
    key: `settings-password:${session.user.id}`,
    request,
    ...getLoginRateLimitConfig()
  });

  if (!rateLimit.ok) {
    return NextResponse.json(
      {
        code: "rate_limited",
        error: "Too many password update attempts. Please try again shortly."
      },
      { status: 429, headers: rateLimitHeaders(rateLimit) }
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = passwordSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { code: "invalid_fields", error: "Please provide both passwords." },
      { status: 400, headers: rateLimitHeaders(rateLimit) }
    );
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      email: true,
      passwordHash: true
    }
  });

  if (!user?.passwordHash) {
    return NextResponse.json(
      {
        code: "password_unavailable",
        error: "This account does not currently support password changes."
      },
      { status: 400, headers: rateLimitHeaders(rateLimit) }
    );
  }

  const currentPasswordOk = await verifyPassword(
    parsed.data.currentPassword,
    user.passwordHash
  );

  if (!currentPasswordOk) {
    return NextResponse.json(
      { code: "invalid_current_password", error: "Current password is incorrect." },
      { status: 403, headers: rateLimitHeaders(rateLimit) }
    );
  }

  const policy = validatePasswordPolicy(parsed.data.newPassword, user.email);

  if (!policy.ok) {
    return NextResponse.json(
      {
        code: "weak_password",
        error: "New password does not meet the password policy.",
        violations: policy.violations
      },
      { status: 400, headers: rateLimitHeaders(rateLimit) }
    );
  }

  const passwordHash = await hashPassword(parsed.data.newPassword);

  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash }
  });

  return NextResponse.json(
    { ok: true },
    { headers: rateLimitHeaders(rateLimit) }
  );
}
