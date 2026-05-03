import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/password";
import { getLoginRateLimitConfig, isPublicRegistrationEnabled } from "@/lib/config";
import { applyRateLimit, rateLimitHeaders } from "@/lib/rate-limit";
import {
  passwordPolicySummary,
  validatePasswordPolicy
} from "@/lib/password-policy";

const registerSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1).max(256),
  timezone: z.string().min(1).max(100)
});

export async function POST(request: Request) {
  const rateLimit = applyRateLimit({
    key: "register",
    request,
    ...getLoginRateLimitConfig()
  });

  if (!rateLimit.ok) {
    return NextResponse.json(
      { error: "Too many registration attempts. Please try again shortly." },
      {
        status: 429,
        headers: rateLimitHeaders(rateLimit)
      }
    );
  }

  if (!isPublicRegistrationEnabled()) {
    return NextResponse.json(
      { error: "Account creation is temporarily unavailable." },
      {
        status: 403,
        headers: rateLimitHeaders(rateLimit)
      }
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = registerSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please provide a valid email, password, and timezone." },
      {
        status: 400,
        headers: rateLimitHeaders(rateLimit)
      }
    );
  }

  const passwordPolicy = validatePasswordPolicy(
    parsed.data.password,
    parsed.data.email
  );

  if (!passwordPolicy.ok) {
    return NextResponse.json(
      {
        error: `Password does not meet the policy: ${passwordPolicySummary()}`,
        violations: passwordPolicy.violations
      },
      {
        status: 400,
        headers: rateLimitHeaders(rateLimit)
      }
    );
  }

  const existingUser = await prisma.user.findUnique({
    where: { email: parsed.data.email }
  });

  if (existingUser) {
    return NextResponse.json(
      { error: "An account with this email already exists." },
      {
        status: 409,
        headers: rateLimitHeaders(rateLimit)
      }
    );
  }

  const passwordHash = await hashPassword(parsed.data.password);

  const user = await prisma.user.create({
    data: {
      email: parsed.data.email,
      passwordHash,
      timezone: parsed.data.timezone
    },
    select: {
      id: true,
      email: true,
      timezone: true
    }
  });

  return NextResponse.json(
    { user },
    { status: 201, headers: rateLimitHeaders(rateLimit) }
  );
}
