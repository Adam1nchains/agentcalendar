import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/password";
import {
  getRegistrationRateLimitConfig,
  isPublicRegistrationEnabled
} from "@/lib/config";
import { applyRateLimit, rateLimitHeaders } from "@/lib/rate-limit";
import { verifyTurnstileToken } from "@/lib/turnstile";
import {
  passwordPolicySummary,
  validatePasswordPolicy
} from "@/lib/password-policy";

const registerSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1).max(256),
  timezone: z.string().min(1).max(100),
  turnstileToken: z.string().optional()
});

export async function POST(request: Request) {
  const rateLimit = applyRateLimit({
    key: "register",
    request,
    ...getRegistrationRateLimitConfig()
  });

  if (!rateLimit.ok) {
    return NextResponse.json(
      {
        code: "rate_limited",
        error: "Too many registration attempts. Please try again shortly."
      },
      {
        status: 429,
        headers: rateLimitHeaders(rateLimit)
      }
    );
  }

  if (!isPublicRegistrationEnabled()) {
    return NextResponse.json(
      {
        code: "registration_unavailable",
        error: "Account creation is temporarily unavailable."
      },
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
      {
        code: "invalid_fields",
        error: "Please provide a valid email, password, and timezone."
      },
      {
        status: 400,
        headers: rateLimitHeaders(rateLimit)
      }
    );
  }

  const turnstile = await verifyTurnstileToken(parsed.data.turnstileToken);

  if (!turnstile.ok) {
    return NextResponse.json(
      {
        code: "turnstile_failed",
        error: "Please complete the security check and try again."
      },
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
        code: "weak_password",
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
      {
        code: "duplicate_email",
        error: "An account with this email already exists."
      },
      {
        status: 409,
        headers: rateLimitHeaders(rateLimit)
      }
    );
  }

  const passwordHash = await hashPassword(parsed.data.password);

  try {
    const user = await prisma.user.create({
      data: {
        name: "User",
        email: parsed.data.email,
        passwordHash,
        timezone: parsed.data.timezone
      },
      select: {
        id: true,
        name: true,
        email: true,
        timezone: true
      }
    });

    return NextResponse.json(
      { user },
      { status: 201, headers: rateLimitHeaders(rateLimit) }
    );
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        {
          code: "duplicate_email",
          error: "An account with this email already exists."
        },
        {
          status: 409,
          headers: rateLimitHeaders(rateLimit)
        }
      );
    }

    return NextResponse.json(
      {
        code: "create_failed",
        error: "Unable to create account."
      },
      {
        status: 500,
        headers: rateLimitHeaders(rateLimit)
      }
    );
  }
}
