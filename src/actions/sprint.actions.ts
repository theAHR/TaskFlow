"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/session";
import { logActivity, createNotification } from "@/lib/activity";
import { ActionResult } from "@/types";
import { SprintStatus } from "@prisma/client";
import { z } from "zod";

const createSprintSchema = z.object({
  name: z.string().min(1, "نام اسپرینت الزامی است"),
  goal: z.string().optional(),
  projectId: z.string().min(1),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  capacity: z.number().default(0),
});

export async function createSprint(
  input: z.infer<typeof createSprintSchema>
): Promise<ActionResult<{ id: string }>> {
  try {
    await requirePermission("MANAGE_SPRINTS");
    const data = createSprintSchema.parse(input);

    const sprint = await prisma.sprint.create({
      data: {
        name: data.name,
        goal: data.goal,
        projectId: data.projectId,
        startDate: data.startDate ? new Date(data.startDate) : null,
        endDate: data.endDate ? new Date(data.endDate) : null,
        capacity: data.capacity,
      },
    });

    await logActivity("SPRINT_CREATED", "Sprint", sprint.id, { name: sprint.name });
    revalidatePath(`/projects/${data.projectId}`);
    return { success: true, data: { id: sprint.id } };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : "خطا در ایجاد اسپرینت" };
  }
}

export async function startSprint(sprintId: string): Promise<ActionResult> {
  try {
    await requirePermission("MANAGE_SPRINTS");

    const sprint = await prisma.sprint.findUnique({ where: { id: sprintId } });
    if (!sprint) return { success: false, error: "اسپرینت یافت نشد" };

    await prisma.sprint.updateMany({
      where: { projectId: sprint.projectId, status: "ACTIVE" },
      data: { status: "COMPLETED" },
    });

    await prisma.sprint.update({
      where: { id: sprintId },
      data: { status: "ACTIVE", startDate: sprint.startDate || new Date() },
    });

    await logActivity("SPRINT_STARTED", "Sprint", sprintId);

    const projectTasks = await prisma.task.findMany({
      where: { projectId: sprint.projectId, assigneeId: { not: null } },
      select: { assigneeId: true },
    });

    const uniqueAssignees = [...new Set(projectTasks.map((t) => t.assigneeId).filter(Boolean))];
    for (const userId of uniqueAssignees) {
      if (userId) {
        await createNotification(
          userId,
          "SPRINT_STARTED",
          "شروع اسپرینت",
          `اسپرینت «${sprint.name}» آغاز شد`,
          `/projects/${sprint.projectId}/sprints/${sprintId}`
        );
      }
    }

    revalidatePath(`/projects/${sprint.projectId}`);
    return { success: true };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : "خطا" };
  }
}

export async function completeSprint(sprintId: string): Promise<ActionResult> {
  try {
    await requirePermission("MANAGE_SPRINTS");

    const sprint = await prisma.sprint.update({
      where: { id: sprintId },
      data: { status: "COMPLETED", endDate: new Date() },
    });

    await logActivity("SPRINT_COMPLETED", "Sprint", sprintId);
    revalidatePath(`/projects/${sprint.projectId}`);
    return { success: true };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : "خطا" };
  }
}

export async function updateSprint(
  sprintId: string,
  data: Partial<{
    name: string;
    goal: string;
    startDate: string | null;
    endDate: string | null;
    capacity: number;
  }>
): Promise<ActionResult> {
  try {
    await requirePermission("MANAGE_SPRINTS");

    const sprint = await prisma.sprint.update({
      where: { id: sprintId },
      data: {
        ...data,
        startDate: data.startDate ? new Date(data.startDate) : data.startDate === null ? null : undefined,
        endDate: data.endDate ? new Date(data.endDate) : data.endDate === null ? null : undefined,
      },
    });

    await logActivity("SPRINT_CREATED", "Sprint", sprintId, { updated: true });
    revalidatePath(`/projects/${sprint.projectId}`);
    return { success: true };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : "خطا در بروزرسانی" };
  }
}

export async function deleteSprint(sprintId: string): Promise<ActionResult> {
  try {
    await requirePermission("MANAGE_SPRINTS");

    const sprint = await prisma.sprint.findUnique({ where: { id: sprintId } });
    if (!sprint) return { success: false, error: "اسپرینت یافت نشد" };

    await prisma.task.updateMany({ where: { sprintId }, data: { sprintId: null } });
    await prisma.sprint.delete({ where: { id: sprintId } });
    await logActivity("SPRINT_COMPLETED", "Sprint", sprintId, { deleted: true });
    revalidatePath(`/projects/${sprint.projectId}`);
    return { success: true };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : "خطا در حذف" };
  }
}

export async function getSprints(projectId: string) {
  return prisma.sprint.findMany({
    where: { projectId },
    include: {
      _count: { select: { tasks: true } },
      tasks: { select: { storyPoints: true, status: true } },
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function getSprintById(sprintId: string) {
  return prisma.sprint.findUnique({
    where: { id: sprintId },
    include: {
      project: { select: { id: true, name: true, key: true } },
      tasks: {
        include: {
          assignee: { select: { id: true, name: true, avatar: true } },
          labels: { include: { label: true } },
        },
        orderBy: { order: "asc" },
      },
    },
  });
}
