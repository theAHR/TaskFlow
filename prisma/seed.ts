import { PrismaClient, UserRole, TaskStatus, TaskType, TaskPriority, ProjectStatus, SprintStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 شروع seed...");

  const password = await bcrypt.hash("admin123", 12);

  const admin = await prisma.user.upsert({
    where: { email: "admin@taskflow.ir" },
    update: {},
    create: {
      email: "admin@taskflow.ir",
      name: "مدیر سیستم",
      password,
      role: UserRole.SUPER_ADMIN,
    },
  });

  const departments = await Promise.all([
    prisma.department.upsert({
      where: { name: "فرانت‌اند" },
      update: {},
      create: { name: "فرانت‌اند", description: "تیم توسعه رابط کاربری" },
    }),
    prisma.department.upsert({
      where: { name: "بک‌اند" },
      update: {},
      create: { name: "بک‌اند", description: "تیم توسعه سمت سرور" },
    }),
    prisma.department.upsert({
      where: { name: "DevOps" },
      update: {},
      create: { name: "DevOps", description: "تیم زیرساخت و استقرار" },
    }),
    prisma.department.upsert({
      where: { name: "QA" },
      update: {},
      create: { name: "QA", description: "تیم تضمین کیفیت" },
    }),
    prisma.department.upsert({
      where: { name: "UI/UX" },
      update: {},
      create: { name: "UI/UX", description: "تیم طراحی تجربه کاربری" },
    }),
  ]);

  const devPassword = await bcrypt.hash("dev123", 12);

  const users = await Promise.all([
    prisma.user.upsert({
      where: { email: "ali@taskflow.ir" },
      update: {},
      create: {
        email: "ali@taskflow.ir",
        name: "علی محمدی",
        password: devPassword,
        role: UserRole.DEPARTMENT_MANAGER,
        departmentId: departments[0].id,
      },
    }),
    prisma.user.upsert({
      where: { email: "sara@taskflow.ir" },
      update: {},
      create: {
        email: "sara@taskflow.ir",
        name: "سارا احمدی",
        password: devPassword,
        role: UserRole.TEAM_LEAD,
        departmentId: departments[1].id,
      },
    }),
    prisma.user.upsert({
      where: { email: "reza@taskflow.ir" },
      update: {},
      create: {
        email: "reza@taskflow.ir",
        name: "رضا کریمی",
        password: devPassword,
        role: UserRole.DEVELOPER,
        departmentId: departments[0].id,
      },
    }),
    prisma.user.upsert({
      where: { email: "maryam@taskflow.ir" },
      update: {},
      create: {
        email: "maryam@taskflow.ir",
        name: "مریم حسینی",
        password: devPassword,
        role: UserRole.DEVELOPER,
        departmentId: departments[1].id,
      },
    }),
  ]);

  await prisma.department.update({
    where: { id: departments[0].id },
    data: { managerId: users[0].id },
  });

  const teams = await Promise.all([
    prisma.team.upsert({
      where: { departmentId_name: { departmentId: departments[0].id, name: "تیم React" } },
      update: {},
      create: {
        name: "تیم React",
        departmentId: departments[0].id,
        leaderId: users[0].id,
        capacity: 40,
      },
    }),
    prisma.team.upsert({
      where: { departmentId_name: { departmentId: departments[1].id, name: "تیم API" } },
      update: {},
      create: {
        name: "تیم API",
        departmentId: departments[1].id,
        leaderId: users[1].id,
        capacity: 40,
      },
    }),
  ]);

  await Promise.all([
    prisma.teamMember.upsert({
      where: { teamId_userId: { teamId: teams[0].id, userId: users[2].id } },
      update: {},
      create: { teamId: teams[0].id, userId: users[2].id },
    }),
    prisma.teamMember.upsert({
      where: { teamId_userId: { teamId: teams[1].id, userId: users[3].id } },
      update: {},
      create: { teamId: teams[1].id, userId: users[3].id },
    }),
  ]);

  const project = await prisma.project.upsert({
    where: { key: "TFW" },
    update: {},
    create: {
      name: "تسک‌فلو",
      key: "TFW",
      description: "پلتفرم مدیریت پروژه سازمانی",
      ownerId: admin.id,
      departmentId: departments[0].id,
      status: ProjectStatus.ACTIVE,
      startDate: new Date("2026-01-01"),
      endDate: new Date("2026-12-31"),
      gitRepo: "https://github.com/taskflow/app",
    },
  });

  const sprint = await prisma.sprint.create({
    data: {
      name: "اسپرینت ۱",
      goal: "راه‌اندازی MVP پلتفرم",
      projectId: project.id,
      status: SprintStatus.ACTIVE,
      startDate: new Date("2026-07-01"),
      endDate: new Date("2026-07-15"),
      capacity: 40,
      storyPoints: 21,
    },
  });

  const labels = await Promise.all([
    prisma.label.create({ data: { name: "frontend", color: "#6366f1", projectId: project.id } }),
    prisma.label.create({ data: { name: "backend", color: "#8b5cf6", projectId: project.id } }),
    prisma.label.create({ data: { name: "urgent", color: "#ef4444", projectId: project.id } }),
  ]);

  const tasks = [
    { title: "طراحی صفحه داشبورد", type: TaskType.FEATURE, status: TaskStatus.DONE, priority: TaskPriority.HIGH, storyPoints: 5, assigneeId: users[2].id },
    { title: "پیاده‌سازی احراز هویت", type: TaskType.FEATURE, status: TaskStatus.DONE, priority: TaskPriority.CRITICAL, storyPoints: 8, assigneeId: users[3].id },
    { title: "ایجاد API پروژه‌ها", type: TaskType.FEATURE, status: TaskStatus.IN_PROGRESS, priority: TaskPriority.HIGH, storyPoints: 5, assigneeId: users[3].id },
    { title: "طراحی Kanban Board", type: TaskType.FEATURE, status: TaskStatus.IN_PROGRESS, priority: TaskPriority.MEDIUM, storyPoints: 8, assigneeId: users[2].id },
    { title: "رفع باگ ورود", type: TaskType.BUG, status: TaskStatus.CODE_REVIEW, priority: TaskPriority.HIGHEST, storyPoints: 2, assigneeId: users[2].id },
    { title: "تست واحد سرویس‌ها", type: TaskType.TASK, status: TaskStatus.TODO, priority: TaskPriority.MEDIUM, storyPoints: 3, assigneeId: users[3].id },
    { title: "مستندسازی API", type: TaskType.TASK, status: TaskStatus.BACKLOG, priority: TaskPriority.LOW, storyPoints: 3 },
    { title: "بهینه‌سازی عملکرد", type: TaskType.IMPROVEMENT, status: TaskStatus.BACKLOG, priority: TaskPriority.MEDIUM, storyPoints: 5 },
  ];

  for (let i = 0; i < tasks.length; i++) {
    const taskData = tasks[i];
    const task = await prisma.task.create({
      data: {
        title: taskData.title,
        type: taskData.type,
        status: taskData.status,
        priority: taskData.priority,
        storyPoints: taskData.storyPoints,
        projectId: project.id,
        sprintId: sprint.id,
        reporterId: admin.id,
        assigneeId: taskData.assigneeId || null,
        departmentId: departments[0].id,
        order: i,
        completedAt: taskData.status === TaskStatus.DONE ? new Date() : null,
        dueDate: new Date("2026-07-20"),
      },
    });

    if (i < 2) {
      await prisma.taskLabel.create({
        data: { taskId: task.id, labelId: labels[i].id },
      });
    }
  }

  await prisma.activityLog.create({
    data: {
      action: "PROJECT_CREATED",
      entityType: "Project",
      entityId: project.id,
      details: JSON.stringify({ name: project.name }),
      userId: admin.id,
    },
  });

  console.log("✅ Seed completed!");
  console.log("");
  console.log("📧 Admin: admin@taskflow.ir / admin123");
  console.log("📧 Developer: reza@taskflow.ir / dev123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
