"use server";

import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/session";
import { logActivity } from "@/lib/activity";
import { ActionResult } from "@/types";
import { UserRole } from "@prisma/client";
import { z } from "zod";

const createUserSchema = z.object({
  email: z.string().email("ایمیل نامعتبر است"),
  name: z.string().min(1, "نام الزامی است"),
  password: z.string().min(6, "رمز عبور باید حداقل ۶ کاراکتر باشد"),
  role: z.nativeEnum(UserRole).default("DEVELOPER"),
  departmentId: z.string().optional(),
});

export async function createUser(
  input: z.infer<typeof createUserSchema>
): Promise<ActionResult<{ id: string }>> {
  try {
    await requirePermission("MANAGE_USERS");
    const data = createUserSchema.parse(input);

    const existing = await prisma.user.findUnique({ where: { email: data.email } });
    if (existing) return { success: false, error: "ایمیل تکراری است" };

    const hashedPassword = await bcrypt.hash(data.password, 12);

    const user = await prisma.user.create({
      data: {
        email: data.email,
        name: data.name,
        password: hashedPassword,
        role: data.role,
        departmentId: data.departmentId || null,
      },
    });

    await logActivity("USER_CREATED", "User", user.id, { email: user.email });
    revalidatePath("/admin/users");
    return { success: true, data: { id: user.id } };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : "خطا در ایجاد کاربر" };
  }
}

export async function updateUser(
  userId: string,
  data: Partial<{
    name: string;
    role: UserRole;
    departmentId: string | null;
    isActive: boolean;
  }>
): Promise<ActionResult> {
  try {
    await requirePermission("MANAGE_USERS");

    await prisma.user.update({ where: { id: userId }, data });
    await logActivity("USER_UPDATED", "User", userId, data as Record<string, unknown>);
    revalidatePath("/admin/users");
    return { success: true };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : "خطا در بروزرسانی" };
  }
}

export async function resetUserPassword(userId: string, newPassword: string): Promise<ActionResult> {
  try {
    await requirePermission("MANAGE_USERS");

    const hashedPassword = await bcrypt.hash(newPassword, 12);
    await prisma.user.update({ where: { id: userId }, data: { password: hashedPassword } });
    return { success: true };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : "خطا در بازنشانی رمز" };
  }
}

export async function deleteUser(userId: string): Promise<ActionResult> {
  try {
    await requirePermission("MANAGE_USERS");
    await prisma.user.delete({ where: { id: userId } });
    await logActivity("USER_DELETED", "User", userId);
    revalidatePath("/admin/users");
    return { success: true };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : "خطا در حذف کاربر" };
  }
}

export async function getUsers() {
  return prisma.user.findMany({
    include: {
      department: { select: { id: true, name: true } },
      _count: { select: { assignedTasks: true } },
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function getActiveUsers() {
  return prisma.user.findMany({
    where: { isActive: true },
    select: { id: true, name: true },
    orderBy: { name: "asc" },
  });
}

export async function getUserById(userId: string) {
  return prisma.user.findUnique({
    where: { id: userId },
    include: {
      department: true,
      assignedTasks: {
        where: { status: { notIn: ["DONE", "CANCELLED"] } },
        take: 10,
        include: { project: { select: { name: true, key: true } } },
      },
    },
  });
}
