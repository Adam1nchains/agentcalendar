import { randomBytes } from "crypto";
import { NextResponse } from "next/server";
import { getUserSession } from "@/lib/auth";
import { hashPassword } from "@/lib/password";
import { validatePasswordPolicy } from "@/lib/password-policy";
import { prisma } from "@/lib/prisma";

type RouteContext = {
  params: Promise<{ userId: string }>;
};

function createTemporaryPassword() {
  return `Ac!${randomBytes(14).toString("hex")}Z9`;
}

function createPolicyCompliantTemporaryPassword(email: string) {
  for (let attempt = 0; attempt < 10; attempt += 1) {
    const candidate = createTemporaryPassword();

    if (validatePasswordPolicy(candidate, email).ok) {
      return candidate;
    }
  }

  throw new Error("Unable to create a policy-compliant temporary password.");
}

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

export async function POST(_request: Request, context: RouteContext) {
  const auth = await requireAdmin();

  if (auth.error) {
    return auth.error;
  }

  const { userId } = await context.params;

  if (userId === auth.session.user.id) {
    return NextResponse.json(
      { error: "You cannot reset your own admin password from here." },
      { status: 400 }
    );
  }

  const existing = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true
    }
  });

  if (!existing) {
    return NextResponse.json({ error: "User not found." }, { status: 404 });
  }

  const temporaryPassword = createPolicyCompliantTemporaryPassword(existing.email);
  const passwordHash = await hashPassword(temporaryPassword);

  const user = await prisma.user.update({
    where: { id: userId },
    data: { passwordHash },
    select: {
      id: true,
      email: true
    }
  });

  return NextResponse.json({ user, temporaryPassword });
}
