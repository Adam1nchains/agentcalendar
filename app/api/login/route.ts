import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { verifyPassword } from "@/lib/password";
import {
  SESSION_COOKIE_NAME,
  createSessionValue,
  getSessionCookieOptions
} from "@/lib/session";
import { getLoginRateLimitConfig } from "@/lib/config";
import { applyRateLimit, rateLimitHeaders } from "@/lib/rate-limit";
import { getPublicUrl } from "@/lib/request-url";
import { createLoginLog } from "@/lib/login-log";

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(8),
  callbackUrl: z.string().optional()
});

export async function POST(request: Request) {
  const rateLimit = applyRateLimit({
    key: "login",
    request,
    ...getLoginRateLimitConfig()
  });

  if (!rateLimit.ok) {
    return NextResponse.redirect(
      getPublicUrl(request, "/login?error=rate_limited"),
      { headers: rateLimitHeaders(rateLimit) }
    );
  }

  const formData = await request.formData();
  const parsed = loginSchema.safeParse({
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
    callbackUrl: String(formData.get("callbackUrl") ?? "/dashboard")
  });

  if (!parsed.success) {
    await createLoginLog({
      request,
      email: String(formData.get("email") ?? ""),
      outcome: "failure",
      reason: "invalid_form"
    });

    return NextResponse.redirect(getPublicUrl(request, "/login?error=default"), {
      headers: rateLimitHeaders(rateLimit)
    });
  }

  const user = await prisma.user.findUnique({
    where: { email: parsed.data.email }
  });

  if (!user?.passwordHash) {
    await createLoginLog({
      request,
      email: parsed.data.email,
      outcome: "failure",
      reason: "unknown_or_passwordless_user"
    });

    return NextResponse.redirect(
      getPublicUrl(request, "/login?error=CredentialsSignin"),
      { headers: rateLimitHeaders(rateLimit) }
    );
  }

  if (user.status === "disabled") {
    await createLoginLog({
      request,
      email: parsed.data.email,
      outcome: "failure",
      reason: "account_disabled",
      userId: user.id
    });

    return NextResponse.redirect(
      getPublicUrl(request, "/login?error=account_disabled"),
      { headers: rateLimitHeaders(rateLimit) }
    );
  }

  const valid = await verifyPassword(parsed.data.password, user.passwordHash);

  if (!valid) {
    await createLoginLog({
      request,
      email: parsed.data.email,
      outcome: "failure",
      reason: "invalid_password",
      userId: user.id
    });

    return NextResponse.redirect(
      getPublicUrl(request, "/login?error=CredentialsSignin"),
      { headers: rateLimitHeaders(rateLimit) }
    );
  }

  await createLoginLog({
    request,
    email: parsed.data.email,
    outcome: "success",
    reason: "credentials",
    userId: user.id
  });

  const targetUrl = getPublicUrl(
    request,
    parsed.data.callbackUrl || "/dashboard"
  );
  const response = NextResponse.redirect(targetUrl, {
    headers: rateLimitHeaders(rateLimit)
  });

  response.cookies.set(
    SESSION_COOKIE_NAME,
    createSessionValue(user.id),
    getSessionCookieOptions()
  );

  return response;
}
