import { NextResponse } from "next/server";
import { z } from "zod";
import { getUserSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { isValidTimezone } from "@/lib/timezone";

const timezoneSchema = z.object({
  timezone: z.string().min(1).max(100)
});

export async function PATCH(request: Request) {
  const session = await getUserSession();

  if (!session?.user?.id) {
    return NextResponse.json(
      { code: "unauthorized", error: "Sign in required." },
      { status: 401 }
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = timezoneSchema.safeParse(body);

  if (!parsed.success || !isValidTimezone(parsed.data.timezone)) {
    return NextResponse.json(
      { code: "invalid_timezone", error: "Please choose a valid timezone." },
      { status: 400 }
    );
  }

  const user = await prisma.user.update({
    where: { id: session.user.id },
    data: { timezone: parsed.data.timezone },
    select: {
      id: true,
      timezone: true
    }
  });

  return NextResponse.json({ user });
}
