import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getAgentApiHost } from "@/lib/config";

const SESSION_COOKIE_NAME = "agentcalendar_session";
const API_ALLOWED_PREFIX = "/api/agent/";

export function middleware(request: NextRequest) {
  const host =
    request.headers.get("x-forwarded-host") ??
    request.headers.get("host") ??
    "";
  const normalizedHost = host.split(",")[0]?.trim().toLowerCase() || "";
  const agentApiHost = getAgentApiHost();
  const { pathname } = request.nextUrl;

  if (agentApiHost && normalizedHost === agentApiHost) {
    if (!pathname.startsWith(API_ALLOWED_PREFIX)) {
      return new NextResponse("Not Found", { status: 404 });
    }

    return NextResponse.next();
  }

  const hasSession = Boolean(request.cookies.get(SESSION_COOKIE_NAME)?.value);

  if (
    !hasSession &&
    (pathname.startsWith("/dashboard") ||
      pathname.startsWith("/audit") ||
      pathname.startsWith("/events"))
  ) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("callbackUrl", request.nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"]
};
