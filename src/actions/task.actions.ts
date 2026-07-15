"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAuth, requirePermission } from "@/lib/session";
import { logActivity, createNotification } from "@/lib/activity";
import { ActionResult } from "@/types";
import { TaskStatus, TaskPriority, TaskType } from "@prisma/client";
import { z } from "zod";

const createTaskSchema = z.object({
  title: z.string().min(1, "عنوان الزامی است"),
  description: z.string().optional(),
  type: z.nativeEnum(TaskType).default("TASK"),
  priority: z.nativeEnum(TaskPriority).default("MEDIUM"),
  projectId: z.string().min(1),
  assigneeId: z.string().optional(),
  sprintId: z.string().optional(),
  storyPoints: z.number().optional(),
  dueDate: z.string().optional(),
});

export async function createTask(input: z.infer<typeof createTaskSchema>): Promise<ActionResult<{ id: string }>> {
  try {
    const user = await requirePermission("MANAGE_TASKS");
    const data = createTaskSchema.parse(input);

    const project = await prisma.project.findUnique({ where: { id: data.projectId } });
    if (!project) return { success: false, error: "پروژه یافت نشد" };

    const task = await prisma.task.create({
      data: {
        title: data.title,
        description: data.description,
        type: data.type,
        priority: data.priority,
        projectId: data.projectId,
        reporterId: user.id,
        assigneeId: data.assigneeId || null,
        sprintId: data.sprintId || null,
        storyPoints: data.storyPoints,
        dueDate: data.dueDate ? new Date(data.dueDate) : null,
        departmentId: project.departmentId,
      },
    });

    await logActivity("TASK_CREATED", "Task", task.id, { title: task.title });

    if (data.assigneeId) {
      await createNotification(
        data.assigneeId,
        "TASK_ASSIGNED",
        "وظیفه جدید",
        `وظیفه «${task.title}» به شما اختصاص داده شد`,
        `/tasks/${task.id}`
      );
    }

    revalidatePath(`/projects/${data.projectId}`);
    revalidatePath("/tasks");
    return { success: true, data: { id: task.id } };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : "خطا در ایجاد وظیفه" };
  }
}

export async function updateTaskStatus(
  taskId: string,
  status: TaskStatus
): Promise<ActionResult> {
  try {
    const user = await requireAuth();

    const task = await prisma.task.findUnique({ where: { id: taskId } });
    if (!task) return { success: false, error: "وظیفه یافت نشد" };

    const canUpdate =
      user.role === "SUPER_ADMIN" ||
      user.role === "DEPARTMENT_MANAGER" ||
      user.role === "TEAM_LEAD" ||
      task.assigneeId === user.id;

    if (!canUpdate) return { success: false, error: "دسترسی ندارید" };

    await prisma.task.update({
      where: { id: taskId },
      data: {
        status,
        completedAt: status === "DONE" ? new Date() : null,
      },
    });

    await logActivity("TASK_STATUS_CHANGED", "Task", taskId, { from: task.status, to: status });

    if (task.assigneeId && task.assigneeId !== user.id) {
      await createNotification(
        task.assigneeId,
        "TASK_STATUS_CHANGED",
        "تغییر وضعیت",
        `وضعیت وظیفه «${task.title}» تغییر کرد`,
        `/tasks/${taskId}`
      );
    }

    revalidatePath(`/projects/${task.projectId}`);
    revalidatePath("/tasks");
    return { success: true };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : "خطا در بروزرسانی" };
  }
}

export async function updateTask(
  taskId: string,
  data: Partial<{
    title: string;
    description: string;
    type: TaskType;
    status: TaskStatus;
    priority: TaskPriority;
    assigneeId: string | null;
    storyPoints: number;
    dueDate: string | null;
    sprintId: string | null;
  }>
): Promise<ActionResult> {
  try {
    await requirePermission("MANAGE_TASKS");

    const task = await prisma.task.findUnique({ where: { id: taskId } });
    if (!task) return { success: false, error: "وظیفه یافت نشد" };

    const updateData: Parameters<typeof prisma.task.update>[0]["data"] = {
      ...data,
      dueDate: data.dueDate ? new Date(data.dueDate) : data.dueDate === null ? null : undefined,
    };

    if (data.status !== undefined) {
      updateData.completedAt = data.status === "DONE" ? new Date() : null;
    }

    await prisma.task.update({
      where: { id: taskId },
      data: updateData,
    });

    await logActivity("TASK_UPDATED", "Task", taskId, data as Record<string, unknown>);
    revalidatePath(`/projects/${task.projectId}`);
    revalidatePath(`/tasks/${taskId}`);
    revalidatePath("/tasks");
    return { success: true };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : "خطا در بروزرسانی" };
  }
}

export async function deleteTask(taskId: string): Promise<ActionResult> {
  try {
    await requirePermission("MANAGE_TASKS");

    const task = await prisma.task.findUnique({ where: { id: taskId } });
    if (!task) return { success: false, error: "وظیفه یافت نشد" };

    await prisma.task.delete({ where: { id: taskId } });
    revalidatePath(`/projects/${task.projectId}`);
    revalidatePath("/tasks");
    return { success: true };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : "خطا در حذف" };
  }
}

export async function addComment(taskId: string, content: string): Promise<ActionResult<{ id: string }>> {
  try {
    const user = await requireAuth();

    const task = await prisma.task.findUnique({
      where: { id: taskId },
      include: { assignee: true, reporter: true },
    });
    if (!task) return { success: false, error: "وظیفه یافت نشد" };

    const comment = await prisma.comment.create({
      data: { content, taskId, authorId: user.id },
    });

    await logActivity("COMMENT_ADDED", "Task", taskId, { commentId: comment.id });

    const notifyUsers = [task.assigneeId, task.reporterId].filter(
      (id): id is string => id !== null && id !== user.id
    );

    for (const userId of notifyUsers) {
      await createNotification(
        userId,
        "COMMENT_ADDED",
        "نظر جدید",
        `نظر جدیدی روی وظیفه «${task.title}» ثبت شد`,
        `/tasks/${taskId}`
      );
    }

    revalidatePath(`/tasks/${taskId}`);
    return { success: true, data: { id: comment.id } };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : "خطا در ثبت نظر" };
  }
}

export async function logTime(
  taskId: string,
  hours: number,
  description?: string
): Promise<ActionResult> {
  try {
    const user = await requireAuth();

    await prisma.timeLog.create({
      data: { taskId, userId: user.id, hours, description },
    });

    await prisma.task.update({
      where: { id: taskId },
      data: { actualHours: { increment: hours } },
    });

    await logActivity("TIME_LOGGED", "Task", taskId, { hours });
    revalidatePath(`/tasks/${taskId}`);
    return { success: true };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : "خطا در ثبت زمان" };
  }
}

export async function getTasks(filters?: {
  projectId?: string;
  assigneeId?: string;
  status?: TaskStatus;
  sprintId?: string;
}) {
  return prisma.task.findMany({
    where: {
      ...(filters?.projectId && { projectId: filters.projectId }),
      ...(filters?.assigneeId && { assigneeId: filters.assigneeId }),
      ...(filters?.status && { status: filters.status }),
      ...(filters?.sprintId && { sprintId: filters.sprintId }),
    },
    include: {
      assignee: { select: { id: true, name: true, avatar: true } },
      reporter: { select: { id: true, name: true } },
      project: { select: { id: true, name: true, key: true } },
      sprint: { select: { id: true, name: true } },
      labels: { include: { label: true } },
      _count: { select: { comments: true, subTasks: true } },
    },
    orderBy: [{ order: "asc" }, { createdAt: "desc" }],
  });
}

export async function getTaskById(taskId: string) {
  return prisma.task.findUnique({
    where: { id: taskId },
    include: {
      assignee: { select: { id: true, name: true, avatar: true } },
      reporter: { select: { id: true, name: true, avatar: true } },
      project: { select: { id: true, name: true, key: true } },
      sprint: { select: { id: true, name: true } },
      epic: { select: { id: true, title: true } },
      labels: { include: { label: true } },
      comments: {
        include: { author: { select: { id: true, name: true, avatar: true } } },
        orderBy: { createdAt: "desc" },
      },
      attachments: true,
      timeLogs: {
        include: { user: { select: { id: true, name: true } } },
        orderBy: { date: "desc" },
      },
      checklists: { include: { items: true } },
      subTasks: { select: { id: true, title: true, status: true } },
    },
  });
}
