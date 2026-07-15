import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/prisma";
import { TaskStatus } from "@prisma/client";
import type { DashboardStats, BurndownDataPoint, VelocityDataPoint } from "@/types";

export const getDashboardStats = unstable_cache(
  async (): Promise<DashboardStats> => {
    const [totalProjects, activeUsers, completedTasks, delayedTasks, totalTasks, activeSprints] =
      await Promise.all([
        prisma.project.count({ where: { status: { not: "ARCHIVED" } } }),
        prisma.user.count({ where: { isActive: true } }),
        prisma.task.count({ where: { status: "DONE" } }),
        prisma.task.count({
          where: {
            status: { notIn: ["DONE", "CANCELLED"] },
            dueDate: { lt: new Date() },
          },
        }),
        prisma.task.count(),
        prisma.sprint.count({ where: { status: "ACTIVE" } }),
      ]);

    return { totalProjects, activeUsers, completedTasks, delayedTasks, totalTasks, activeSprints };
  },
  ["dashboard-stats"],
  { revalidate: 30 }
);

export const getDepartmentPerformance = unstable_cache(
  async () => {
    const [departments, completedCounts] = await Promise.all([
      prisma.department.findMany({
        select: {
          id: true,
          name: true,
          _count: { select: { members: true, projects: true, tasks: true } },
        },
        orderBy: { name: "asc" },
      }),
      prisma.task.groupBy({
        by: ["departmentId"],
        where: { departmentId: { not: null }, status: "DONE" },
        _count: { _all: true },
      }),
    ]);

    const completedMap = new Map(
      completedCounts.map((c) => [c.departmentId, c._count._all])
    );

    return departments.map((dept) => {
      const total = dept._count.tasks;
      const completed = completedMap.get(dept.id) ?? 0;
      return {
        id: dept.id,
        name: dept.name,
        memberCount: dept._count.members,
        projectCount: dept._count.projects,
        completionRate: total > 0 ? Math.round((completed / total) * 100) : 0,
      };
    });
  },
  ["department-performance"],
  { revalidate: 30 }
);

export const getRecentActivity = unstable_cache(
  async (limit = 10) => {
    return prisma.activityLog.findMany({
      take: limit,
      orderBy: { createdAt: "desc" },
      include: { user: { select: { id: true, name: true, avatar: true } } },
    });
  },
  ["recent-activity"],
  { revalidate: 15 }
);

export async function getDeveloperStats(userId: string) {
  const [assignedTasks, completedTasks, timeLogs] = await Promise.all([
    prisma.task.count({ where: { assigneeId: userId, status: { notIn: ["DONE", "CANCELLED"] } } }),
    prisma.task.count({ where: { assigneeId: userId, status: "DONE" } }),
    prisma.timeLog.aggregate({
      where: { userId },
      _sum: { hours: true },
    }),
  ]);

  return {
    assignedTasks,
    completedTasks,
    totalHours: timeLogs._sum.hours || 0,
  };
}

export async function getProjectAnalytics(projectId: string) {
  const tasks = await prisma.task.findMany({
    where: { projectId },
    select: { status: true, storyPoints: true, priority: true, completedAt: true, createdAt: true },
  });

  const total = tasks.length;
  const completed = tasks.filter((t) => t.status === "DONE").length;
  const inProgress = tasks.filter((t) => t.status === "IN_PROGRESS").length;
  const totalPoints = tasks.reduce((sum, t) => sum + (t.storyPoints || 0), 0);
  const completedPoints = tasks
    .filter((t) => t.status === "DONE")
    .reduce((sum, t) => sum + (t.storyPoints || 0), 0);

  return {
    total,
    completed,
    inProgress,
    completionRate: total > 0 ? Math.round((completed / total) * 100) : 0,
    totalPoints,
    completedPoints,
  };
}

export async function getBurndownData(sprintId: string): Promise<BurndownDataPoint[]> {
  const sprint = await prisma.sprint.findUnique({
    where: { id: sprintId },
    include: { tasks: { select: { storyPoints: true, status: true, completedAt: true } } },
  });

  if (!sprint || !sprint.startDate || !sprint.endDate) return [];

  const totalPoints = sprint.tasks.reduce((sum, t) => sum + (t.storyPoints || 0), 0);
  const start = new Date(sprint.startDate);
  const end = new Date(sprint.endDate);
  const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  const pointsPerDay = totalPoints / days;

  const data: BurndownDataPoint[] = [];
  for (let i = 0; i <= days; i++) {
    const date = new Date(start);
    date.setDate(date.getDate() + i);
    const completedByDate = sprint.tasks
      .filter((t) => t.completedAt && new Date(t.completedAt) <= date)
      .reduce((sum, t) => sum + (t.storyPoints || 0), 0);

    data.push({
      date: date.toISOString().split("T")[0],
      remaining: totalPoints - completedByDate,
      ideal: Math.max(0, totalPoints - pointsPerDay * i),
    });
  }

  return data;
}

export async function getVelocityData(projectId: string): Promise<VelocityDataPoint[]> {
  const sprints = await prisma.sprint.findMany({
    where: { projectId, status: "COMPLETED" },
    include: { tasks: { select: { storyPoints: true, status: true } } },
    orderBy: { endDate: "asc" },
    take: 6,
  });

  return sprints.map((sprint) => ({
    sprint: sprint.name,
    completed: sprint.tasks
      .filter((t) => t.status === "DONE")
      .reduce((sum, t) => sum + (t.storyPoints || 0), 0),
    planned: sprint.tasks.reduce((sum, t) => sum + (t.storyPoints || 0), 0),
  }));
}

export async function getTeamWorkload(projectId: string) {
  const tasks = await prisma.task.findMany({
    where: { projectId, status: { notIn: ["DONE", "CANCELLED"] } },
    include: { assignee: { select: { id: true, name: true, avatar: true } } },
  });

  const workload = new Map<string, { name: string; avatar: string | null; count: number; points: number }>();

  for (const task of tasks) {
    if (!task.assignee) continue;
    const existing = workload.get(task.assignee.id) || {
      name: task.assignee.name,
      avatar: task.assignee.avatar,
      count: 0,
      points: 0,
    };
    existing.count++;
    existing.points += task.storyPoints || 0;
    workload.set(task.assignee.id, existing);
  }

  return Array.from(workload.entries()).map(([id, data]) => ({ id, ...data }));
}

export async function getTasksByStatus(projectId: string) {
  const statuses = Object.values(TaskStatus);
  const counts = await Promise.all(
    statuses.map(async (status) => ({
      status,
      count: await prisma.task.count({ where: { projectId, status } }),
    }))
  );
  return counts;
}
