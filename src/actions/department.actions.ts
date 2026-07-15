"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/session";
import { logActivity } from "@/lib/activity";
import { ActionResult } from "@/types";
import { z } from "zod";

const createDepartmentSchema = z.object({
  name: z.string().min(1, "نام دپارتمان الزامی است"),
  description: z.string().optional(),
  managerId: z.string().optional(),
});

export async function createDepartment(
  input: z.infer<typeof createDepartmentSchema>
): Promise<ActionResult<{ id: string }>> {
  try {
    await requirePermission("MANAGE_DEPARTMENTS");
    const data = createDepartmentSchema.parse(input);

    const department = await prisma.department.create({
      data: {
        name: data.name,
        description: data.description,
        managerId: data.managerId || null,
      },
    });

    await logActivity("DEPARTMENT_CREATED", "Department", department.id, { name: department.name });
    revalidatePath("/departments");
    return { success: true, data: { id: department.id } };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : "خطا در ایجاد دپارتمان" };
  }
}

export async function updateDepartment(
  departmentId: string,
  data: Partial<{ name: string; description: string; managerId: string | null }>
): Promise<ActionResult> {
  try {
    await requirePermission("MANAGE_DEPARTMENTS");

    await prisma.department.update({ where: { id: departmentId }, data });
    await logActivity("DEPARTMENT_UPDATED", "Department", departmentId, data as Record<string, unknown>);
    revalidatePath("/departments");
    revalidatePath(`/departments/${departmentId}`);
    return { success: true };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : "خطا در بروزرسانی" };
  }
}

export async function deleteDepartment(departmentId: string): Promise<ActionResult> {
  try {
    await requirePermission("MANAGE_DEPARTMENTS");

    const dept = await prisma.department.findUnique({
      where: { id: departmentId },
      include: { _count: { select: { projects: true } } },
    });
    if (!dept) return { success: false, error: "دپارتمان یافت نشد" };
    if (dept._count.projects > 0) {
      return { success: false, error: "ابتدا پروژه‌های این دپارتمان را حذف یا منتقل کنید" };
    }

    await prisma.department.delete({ where: { id: departmentId } });
    await logActivity("DEPARTMENT_UPDATED", "Department", departmentId, { deleted: true });
    revalidatePath("/departments");
    return { success: true };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : "خطا در حذف دپارتمان" };
  }
}

export async function getDepartments() {
  return prisma.department.findMany({
    include: {
      manager: { select: { id: true, name: true, avatar: true } },
      _count: { select: { members: true, teams: true, projects: true } },
    },
    orderBy: { name: "asc" },
  });
}

export async function getDepartmentById(departmentId: string) {
  return prisma.department.findUnique({
    where: { id: departmentId },
    include: {
      manager: { select: { id: true, name: true, avatar: true } },
      members: { select: { id: true, name: true, email: true, role: true, avatar: true } },
      teams: {
        include: {
          leader: { select: { id: true, name: true } },
          _count: { select: { members: true } },
        },
      },
      projects: {
        include: { _count: { select: { tasks: true } } },
      },
    },
  });
}

const createTeamSchema = z.object({
  name: z.string().min(1, "نام تیم الزامی است"),
  description: z.string().optional(),
  departmentId: z.string().min(1),
  leaderId: z.string().optional(),
  capacity: z.number().default(40),
});

export async function createTeam(
  input: z.infer<typeof createTeamSchema>
): Promise<ActionResult<{ id: string }>> {
  try {
    await requirePermission("MANAGE_TEAMS");
    const data = createTeamSchema.parse(input);

    const team = await prisma.team.create({
      data: {
        name: data.name,
        description: data.description,
        departmentId: data.departmentId,
        leaderId: data.leaderId || null,
        capacity: data.capacity,
      },
    });

    await logActivity("TEAM_CREATED", "Team", team.id, { name: team.name });
    revalidatePath("/teams");
    return { success: true, data: { id: team.id } };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : "خطا در ایجاد تیم" };
  }
}

export async function updateTeam(
  teamId: string,
  data: Partial<{
    name: string;
    description: string;
    leaderId: string | null;
    capacity: number;
  }>
): Promise<ActionResult> {
  try {
    await requirePermission("MANAGE_TEAMS");

    await prisma.team.update({ where: { id: teamId }, data });
    await logActivity("TEAM_UPDATED", "Team", teamId, data as Record<string, unknown>);
    revalidatePath("/teams");
    revalidatePath(`/teams/${teamId}`);
    return { success: true };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : "خطا در بروزرسانی" };
  }
}

export async function deleteTeam(teamId: string): Promise<ActionResult> {
  try {
    await requirePermission("MANAGE_TEAMS");

    await prisma.team.delete({ where: { id: teamId } });
    await logActivity("TEAM_UPDATED", "Team", teamId, { deleted: true });
    revalidatePath("/teams");
    return { success: true };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : "خطا در حذف تیم" };
  }
}

export async function addTeamMember(teamId: string, userId: string): Promise<ActionResult> {
  try {
    await requirePermission("MANAGE_TEAMS");

    await prisma.teamMember.create({ data: { teamId, userId } });
    revalidatePath("/teams");
    return { success: true };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : "خطا" };
  }
}

export async function getTeams() {
  return prisma.team.findMany({
    include: {
      department: { select: { id: true, name: true } },
      leader: { select: { id: true, name: true, avatar: true } },
      _count: { select: { members: true, projects: true } },
    },
    orderBy: { name: "asc" },
  });
}

export async function getTeamById(teamId: string) {
  return prisma.team.findUnique({
    where: { id: teamId },
    include: {
      department: { select: { id: true, name: true } },
      leader: { select: { id: true, name: true, avatar: true } },
      members: {
        include: { user: { select: { id: true, name: true, email: true, role: true, avatar: true } } },
      },
      projects: { include: { project: { select: { id: true, name: true, key: true, status: true } } } },
    },
  });
}
