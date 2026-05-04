import { NextResponse } from "next/server";
import { z } from "zod";
import { getUserSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const profileSchema = z.object({
  name: z.string().trim().min(1).max(50)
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
  const parsed = profileSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { code: "invalid_name", error: "Display name must be between 1 and 50 characters." },
      { status: 400 }
    );
  }

  const user = await prisma.user.update({
    where: { id: session.user.id },
    data: { name: parsed.data.name },
    select: {
      id: true,
      name: true
    }
  });

  return NextResponse.json({ user });
}
