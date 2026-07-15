import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "./auth";
import { UserRole } from "@prisma/client";
import { hasPermission, PERMISSIONS } from "./constants";

export async function getSession() {
  return getServerSession(authOptions);
}

export async function getCurrentUser() {
  const session = await getSession();
  return session?.user ?? null;
}

export async function requireAuth() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }
  return user;
}

export async function requireRole(roles: UserRole[]) {
  const user = await requireAuth();
  if (!roles.includes(user.role)) {
    redirect("/dashboard");
  }
  return user;
}

export async function requirePermission(permission: keyof typeof PERMISSIONS) {
  const user = await requireAuth();
  if (!hasPermission(user.role, permission)) {
    redirect("/dashboard");
  }
  return user;
}
