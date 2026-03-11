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
    return NextResponse.json(
      { error: "Too many login attempts. Please try again shortly." },
      {
        status: 429,
        headers: rateLimitHeaders(rateLimit)
      }
    );
  }

  const formData = await request.formData();
  const parsed = loginSchema.safeParse({
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
    callbackUrl: String(formData.get("callbackUrl") ?? "/dashboard")
  });

  if (!parsed.success) {
    return NextResponse.redirect(new URL("/login?error=default", request.url), {
      headers: rateLimitHeaders(rateLimit)
    });
  }

  const user = await prisma.user.findUnique({
    where: { email: parsed.data.email }
  });

  if (!user?.passwordHash) {
    return NextResponse.redirect(
      new URL("/login?error=CredentialsSignin", request.url),
      { headers: rateLimitHeaders(rateLimit) }
    );
  }

  const valid = await verifyPassword(parsed.data.password, user.passwordHash);

  if (!valid) {
    return NextResponse.redirect(
      new URL("/login?error=CredentialsSignin", request.url),
      { headers: rateLimitHeaders(rateLimit) }
    );
  }

  const targetUrl = new URL(parsed.data.callbackUrl || "/dashboard", request.url);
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
