import { NextResponse } from "next/server";
import { z } from "zod";
import { getUserSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const updateUserSchema = z.object({
  status: z.enum(["active", "disabled"])
});

type RouteContext = {
  params: Promise<{ userId: string }>;
};

async function requireAdmin() {
  const session = await getUserSession();

  if (!session?.user?.id) {
    return { error: NextResponse.json({ error: "Unauthorized." }, { status: 401 }) };
  }

  if (session.user.role !== "super_admin") {
    return { error: NextResponse.json({ error: "Forbidden." }, { status: 403 }) };
  }

  return { session };
}

export async function PATCH(request: Request, context: RouteContext) {
  const auth = await requireAdmin();

  if (auth.error) {
    return auth.error;
  }

  const { userId } = await context.params;
  const body = await request.json().catch(() => null);
  const parsed = updateUserSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid account update." }, { status: 400 });
  }

  if (userId === auth.session.user.id) {
    return NextResponse.json(
      { error: "You cannot change your own admin account from here." },
      { status: 400 }
    );
  }

  const existing = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true
    }
  });

  if (!existing) {
    return NextResponse.json({ error: "User not found." }, { status: 404 });
  }

  const user = await prisma.user.update({
    where: { id: existing.id },
    data: { status: parsed.data.status },
    select: {
      id: true,
      email: true,
      status: true
    }
  });

  return NextResponse.json({ user });
}
