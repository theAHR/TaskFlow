"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAuth, requirePermission } from "@/lib/session";
import { logActivity } from "@/lib/activity";
import { ActionResult } from "@/types";
import { ProjectStatus, ProjectPriority } from "@prisma/client";
import { z } from "zod";
import { generateProjectKey } from "@/lib/utils";

const createProjectSchema = z.object({
  name: z.string().min(1, "نام پروژه الزامی است"),
  key: z.string().optional(),
  description: z.string().optional(),
  departmentId: z.string().min(1, "دپارتمان الزامی است"),
  priority: z.nativeEnum(ProjectPriority).default("MEDIUM"),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  gitRepo: z.string().optional(),
  documentation: z.string().optional(),
  deploymentUrl: z.string().optional(),
});

export async function createProject(
  input: z.infer<typeof createProjectSchema>
): Promise<ActionResult<{ id: string }>> {
  try {
    const user = await requirePermission("MANAGE_PROJECTS");
    const data = createProjectSchema.parse(input);

    const key = data.key || generateProjectKey(data.name);
    const existing = await prisma.project.findUnique({ where: { key } });
    if (existing) return { success: false, error: "کلید پروژه تکراری است" };

    const project = await prisma.project.create({
      data: {
        name: data.name,
        key: key.toUpperCase(),
        description: data.description,
        ownerId: user.id,
        departmentId: data.departmentId,
        priority: data.priority,
        startDate: data.startDate ? new Date(data.startDate) : null,
        endDate: data.endDate ? new Date(data.endDate) : null,
        gitRepo: data.gitRepo,
        documentation: data.documentation,
        deploymentUrl: data.deploymentUrl,
      },
    });

    await logActivity("PROJECT_CREATED", "Project", project.id, { name: project.name });
    revalidatePath("/projects");
    return { success: true, data: { id: project.id } };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : "خطا در ایجاد پروژه" };
  }
}

export async function updateProject(
  projectId: string,
  data: Partial<{
    name: string;
    description: string;
    status: ProjectStatus;
    priority: ProjectPriority;
    startDate: string | null;
    endDate: string | null;
    gitRepo: string;
    documentation: string;
    deploymentUrl: string;
  }>
): Promise<ActionResult> {
  try {
    await requirePermission("MANAGE_PROJECTS");

    await prisma.project.update({
      where: { id: projectId },
      data: {
        ...data,
        startDate: data.startDate ? new Date(data.startDate) : data.startDate === null ? null : undefined,
        endDate: data.endDate ? new Date(data.endDate) : data.endDate === null ? null : undefined,
      },
    });

    await logActivity("PROJECT_UPDATED", "Project", projectId, data as Record<string, unknown>);
    revalidatePath(`/projects/${projectId}`);
    revalidatePath("/projects");
    return { success: true };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : "خطا در بروزرسانی" };
  }
}

export async function deleteProject(projectId: string): Promise<ActionResult> {
  try {
    await requirePermission("MANAGE_PROJECTS");

    await prisma.project.delete({ where: { id: projectId } });
    await logActivity("PROJECT_UPDATED", "Project", projectId, { deleted: true });
    revalidatePath("/projects");
    return { success: true };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : "خطا در حذف پروژه" };
  }
}

export async function getProjects() {
  return prisma.project.findMany({
    include: {
      department: { select: { id: true, name: true } },
      owner: { select: { id: true, name: true, avatar: true } },
      _count: { select: { tasks: true, sprints: true } },
    },
    orderBy: { updatedAt: "desc" },
  });
}

export async function getProjectById(projectId: string) {
  return prisma.project.findUnique({
    where: { id: projectId },
    include: {
      department: { select: { id: true, name: true } },
      owner: { select: { id: true, name: true, avatar: true } },
      sprints: { orderBy: { createdAt: "desc" } },
      epics: true,
      labels: true,
      milestones: { orderBy: { dueDate: "asc" } },
      teams: { include: { team: { select: { id: true, name: true } } } },
      _count: { select: { tasks: true } },
    },
  });
}

export async function getProjectTasks(projectId: string) {
  return prisma.task.findMany({
    where: { projectId },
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
