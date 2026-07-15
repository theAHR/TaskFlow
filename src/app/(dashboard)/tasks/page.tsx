import Link from "next/link";
import { requireAuth } from "@/lib/session";
import { getTasks } from "@/actions/task.actions";
import { getProjects } from "@/actions/project.actions";
import { getActiveUsers } from "@/actions/user.actions";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { DataTable, DataTableRow, DataTableCell } from "@/components/shared/data-table";
import { StatusBadge, PriorityBadge, TypeBadge } from "@/components/shared/status-badge";
import { UserAvatar } from "@/components/shared/user-avatar";
import { CreateTaskDialog } from "@/features/tasks/create-task-dialog";
import { TaskRowActions } from "@/features/tasks/task-row-actions";
import { formatJalaliShort } from "@/lib/date";
import { hasPermission } from "@/lib/constants";
import { CheckSquare } from "lucide-react";

const TASK_COLUMNS = [
  { header: "عنوان", width: "26%", align: "start" as const },
  { header: "وضعیت", width: "12%", align: "center" as const },
  { header: "اولویت", width: "10%", align: "center" as const },
  { header: "نوع", width: "10%", align: "center" as const },
  { header: "مسئول", width: "10%", align: "center" as const },
  { header: "مهلت", width: "10%", align: "center" as const },
  { header: "عملیات", width: "8%", align: "center" as const },
];

export default async function TasksPage() {
  const user = await requireAuth();
  const canManageTasks = hasPermission(user.role, "MANAGE_TASKS");
  const tasks = await getTasks(
    user.role === "DEVELOPER" ? { assigneeId: user.id } : undefined
  );
  const projects = canManageTasks ? await getProjects() : [];
  const users = canManageTasks ? await getActiveUsers() : [];

  return (
    <div>
      <PageHeader
        title="وظایف"
        description="لیست تمام وظایف سازمان"
        actions={
          canManageTasks ? (
            <CreateTaskDialog
              projects={projects.map((p) => ({ id: p.id, name: p.name, key: p.key }))}
              users={users}
            />
          ) : undefined
        }
      />

      {tasks.length === 0 ? (
        <EmptyState
          icon={CheckSquare}
          title="وظیفه‌ای یافت نشد"
          description="هنوز وظیفه‌ای ایجاد نشده است"
          action={
            canManageTasks ? (
              <CreateTaskDialog
                projects={projects.map((p) => ({ id: p.id, name: p.name, key: p.key }))}
                users={users}
              />
            ) : undefined
          }
        />
      ) : (
        <DataTable columns={canManageTasks ? TASK_COLUMNS : TASK_COLUMNS.filter((c) => c.header !== "عملیات")}>
          {tasks.map((task) => (
            <DataTableRow key={task.id} className="group">
              <DataTableCell>
                <Link href={`/tasks/${task.id}`} className="block">
                  <p className="font-semibold text-sm group-hover:text-primary transition-colors truncate">
                    {task.title}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5 truncate">
                    <span className="font-mono text-primary/70">{task.project.key}</span>
                    {" — "}
                    {task.project.name}
                  </p>
                </Link>
              </DataTableCell>
              <DataTableCell align="center">
                <div className="flex justify-center">
                  <StatusBadge status={task.status} />
                </div>
              </DataTableCell>
              <DataTableCell align="center">
                <div className="flex justify-center">
                  <PriorityBadge priority={task.priority} />
                </div>
              </DataTableCell>
              <DataTableCell align="center">
                <div className="flex justify-center">
                  <TypeBadge type={task.type} />
                </div>
              </DataTableCell>
              <DataTableCell align="center">
                <div className="flex justify-center">
                  {task.assignee ? (
                    <UserAvatar name={task.assignee.name} avatar={task.assignee.avatar} className="h-7 w-7" />
                  ) : (
                    <span className="text-xs text-muted-foreground">—</span>
                  )}
                </div>
              </DataTableCell>
              <DataTableCell align="center">
                <span className="text-xs font-medium text-muted-foreground whitespace-nowrap">
                  {task.dueDate ? formatJalaliShort(task.dueDate) : "—"}
                </span>
              </DataTableCell>
              {canManageTasks && (
                <DataTableCell align="center">
                  <div className="flex justify-center">
                    <TaskRowActions
                      task={{
                        id: task.id,
                        title: task.title,
                        description: task.description,
                        type: task.type,
                        status: task.status,
                        priority: task.priority,
                        assigneeId: task.assigneeId,
                        sprintId: task.sprintId,
                        storyPoints: task.storyPoints,
                        dueDate: task.dueDate,
                        projectId: task.projectId,
                      }}
                      users={users}
                    />
                  </div>
                </DataTableCell>
              )}
            </DataTableRow>
          ))}
        </DataTable>
      )}
    </div>
  );
}
