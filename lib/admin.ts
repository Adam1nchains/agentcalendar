import { redirect } from "next/navigation";
import { getUserSession } from "@/lib/session";

export async function requireSuperAdminSession() {
  const session = await getUserSession();

  if (!session?.user?.id) {
    redirect("/login");
  }

  if (session.user.role !== "super_admin") {
    redirect("/dashboard");
  }

  return session;
}
