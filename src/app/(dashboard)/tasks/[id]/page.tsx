import { notFound } from "next/navigation";
import { requireAuth } from "@/lib/session";
import { getTaskById } from "@/actions/task.actions";
import { getActiveUsers } from "@/actions/user.actions";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge, PriorityBadge, TypeBadge } from "@/components/shared/status-badge";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { TaskRowActions } from "@/features/tasks/task-row-actions";
import { formatJalaliDateTime, formatRelativeTime } from "@/lib/date";
import { formatPersianNumber } from "@/lib/utils";
import { hasPermission } from "@/lib/constants";

interface TaskPageProps {
  params: Promise<{ id: string }>;
}

export default async function TaskPage({ params }: TaskPageProps) {
  const user = await requireAuth();
  const { id } = await params;
  const task = await getTaskById(id);
  if (!task) notFound();

  const canManage = hasPermission(user.role, "MANAGE_TASKS");
  const users = canManage ? await getActiveUsers() : [];

  return (
    <div className="max-w-4xl">
      <PageHeader
        title={task.title}
        description={`${task.project.key} — ${task.project.name}`}
        actions={
          canManage ? (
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
              redirectAfterDelete="/tasks"
            />
          ) : undefined
        }
      />

      <div className="flex flex-wrap gap-3 mb-6">
        <StatusBadge status={task.status} />
        <PriorityBadge priority={task.priority} />
        <TypeBadge type={task.type} />
        {task.storyPoints && <Badge variant="outline">{formatPersianNumber(task.storyPoints)} SP</Badge>}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          {task.description && (
            <Card>
              <CardHeader><CardTitle className="text-base">توضیحات</CardTitle></CardHeader>
              <CardContent>
                <p className="text-sm whitespace-pre-wrap">{task.description}</p>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader><CardTitle className="text-base">نظرات ({formatPersianNumber(task.comments.length)})</CardTitle></CardHeader>
            <CardContent>
              {task.comments.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">نظری ثبت نشده</p>
              ) : (
                <div className="space-y-4">
                  {task.comments.map((comment) => (
                    <div key={comment.id} className="flex gap-3">
                      <UserAvatar name={comment.author.name} avatar={comment.author.avatar} />
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium">{comment.author.name}</span>
                          <span className="text-xs text-muted-foreground">{formatRelativeTime(comment.createdAt)}</span>
                        </div>
                        <p className="text-sm mt-1">{comment.content}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader><CardTitle className="text-base">جزئیات</CardTitle></CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">مسئول</span>
                {task.assignee ? (
                  <div className="flex items-center gap-2">
                    <UserAvatar name={task.assignee.name} avatar={task.assignee.avatar} className="h-5 w-5" />
                    <span>{task.assignee.name}</span>
                  </div>
                ) : (
                  <span>بدون مسئول</span>
                )}
              </div>
              <Separator />
              <div className="flex justify-between">
                <span className="text-muted-foreground">گزارش‌دهنده</span>
                <span>{task.reporter.name}</span>
              </div>
              <Separator />
              {task.sprint && (
                <>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">اسپرینت</span>
                    <span>{task.sprint.name}</span>
                  </div>
                  <Separator />
                </>
              )}
              {task.dueDate && (
                <>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">مهلت</span>
                    <span>{formatJalaliDateTime(task.dueDate)}</span>
                  </div>
                  <Separator />
                </>
              )}
              <div className="flex justify-between">
                <span className="text-muted-foreground">ساعات تخمینی</span>
                <span>{task.estimatedHours ? formatPersianNumber(task.estimatedHours) : "—"}</span>
              </div>
              <Separator />
              <div className="flex justify-between">
                <span className="text-muted-foreground">ساعات واقعی</span>
                <span>{formatPersianNumber(task.actualHours)}</span>
              </div>
            </CardContent>
          </Card>

          {task.timeLogs.length > 0 && (
            <Card>
              <CardHeader><CardTitle className="text-base">ثبت زمان</CardTitle></CardHeader>
              <CardContent className="space-y-2">
                {task.timeLogs.map((log) => (
                  <div key={log.id} className="flex justify-between text-sm">
                    <span>{log.user.name}</span>
                    <span>{formatPersianNumber(log.hours)} ساعت</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
