import { notFound } from "next/navigation";
import Link from "next/link";
import { requireAuth } from "@/lib/session";
import { getProjectById, getProjectTasks } from "@/actions/project.actions";
import { getActiveUsers } from "@/actions/user.actions";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge, PriorityBadge } from "@/components/shared/status-badge";
import { UserAvatar } from "@/components/shared/user-avatar";
import { KanbanBoard } from "@/features/kanban/kanban-board";
import { CreateTaskDialog } from "@/features/tasks/create-task-dialog";
import { ProjectActions } from "@/features/projects/project-actions";
import { CreateSprintDialog } from "@/features/sprints/create-sprint-dialog";
import { SprintActions } from "@/features/sprints/sprint-actions";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatJalaliShort } from "@/lib/date";
import { formatPersianNumber } from "@/lib/utils";
import { SPRINT_STATUS_LABELS, hasPermission } from "@/lib/constants";
import { ExternalLink, GitBranch } from "lucide-react";
import { SprintStatus } from "@prisma/client";

interface ProjectPageProps {
  params: Promise<{ id: string }>;
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const user = await requireAuth();
  const { id } = await params;
  const project = await getProjectById(id);
  if (!project) notFound();

  const canCreateTask = hasPermission(user.role, "MANAGE_TASKS");
  const canManageProject = hasPermission(user.role, "MANAGE_PROJECTS");
  const canManageSprints = hasPermission(user.role, "MANAGE_SPRINTS");
  const [tasks, users] = await Promise.all([
    getProjectTasks(id),
    canCreateTask ? getActiveUsers() : Promise.resolve([]),
  ]);
  const activeSprint = project.sprints.find((s) => s.status === SprintStatus.ACTIVE);

  return (
    <div>
      <PageHeader
        title={
          <div className="flex items-center gap-3">
            <Badge variant="outline" className="font-mono text-base">{project.key}</Badge>
            <span>{project.name}</span>
          </div>
        }
        description={project.description || undefined}
        actions={
          <div className="flex items-center gap-2">
            {canManageProject && (
              <ProjectActions
                project={{
                  id: project.id,
                  name: project.name,
                  description: project.description,
                  status: project.status,
                  priority: project.priority,
                  startDate: project.startDate,
                  endDate: project.endDate,
                  gitRepo: project.gitRepo,
                  deploymentUrl: project.deploymentUrl,
                }}
              />
            )}
            {canCreateTask && (
              <CreateTaskDialog
                projects={[{ id: project.id, name: project.name, key: project.key }]}
                users={users}
                projectId={id}
                sprints={project.sprints.map((s) => ({ id: s.id, name: s.name, status: s.status }))}
                defaultSprintId={activeSprint?.id}
              />
            )}
          </div>
        }
      />

      <div className="flex flex-wrap gap-4 mb-6 text-sm">
        <StatusBadge status={project.status} type="project" />
        <PriorityBadge priority={project.priority} />
        <div className="flex items-center gap-2">
          <UserAvatar name={project.owner.name} avatar={project.owner.avatar} className="h-6 w-6" />
          <span>{project.owner.name}</span>
        </div>
        <span className="text-muted-foreground">{project.department.name}</span>
        {project.startDate && (
          <span className="text-muted-foreground">شروع: {formatJalaliShort(project.startDate)}</span>
        )}
        {project.gitRepo && (
          <a href={project.gitRepo} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-primary hover:underline">
            <GitBranch className="h-4 w-4" /> مخزن Git
          </a>
        )}
        {project.deploymentUrl && (
          <a href={project.deploymentUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-primary hover:underline">
            <ExternalLink className="h-4 w-4" /> استقرار
          </a>
        )}
      </div>

      <Tabs defaultValue="kanban">
        <TabsList>
          <TabsTrigger value="kanban">کانبان</TabsTrigger>
          <TabsTrigger value="sprints">اسپرینت‌ها</TabsTrigger>
          <TabsTrigger value="overview">نمای کلی</TabsTrigger>
        </TabsList>

        <TabsContent value="kanban" className="mt-4">
          <KanbanBoard tasks={tasks} projectId={id} />
        </TabsContent>

        <TabsContent value="sprints" className="mt-4">
          {canManageSprints && (
            <div className="mb-4">
              <CreateSprintDialog projectId={id} />
            </div>
          )}
          {project.sprints.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">اسپرینتی یافت نشد</p>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {project.sprints.map((sprint) => (
                <Card key={sprint.id} className="relative">
                  {canManageSprints && (
                    <div className="absolute top-2 end-2 z-10">
                      <SprintActions
                        sprint={{
                          id: sprint.id,
                          name: sprint.name,
                          goal: sprint.goal,
                          startDate: sprint.startDate,
                          endDate: sprint.endDate,
                          capacity: sprint.capacity,
                        }}
                      />
                    </div>
                  )}
                  <CardHeader>
                    <div className="flex items-center justify-between pe-8">
                      <CardTitle className="text-base">{sprint.name}</CardTitle>
                      <Badge variant="outline">{SPRINT_STATUS_LABELS[sprint.status]}</Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {sprint.goal && <p className="text-sm text-muted-foreground mb-2">{sprint.goal}</p>}
                    <div className="flex gap-4 text-xs text-muted-foreground">
                      {sprint.startDate && <span>شروع: {formatJalaliShort(sprint.startDate)}</span>}
                      {sprint.endDate && <span>پایان: {formatJalaliShort(sprint.endDate)}</span>}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="overview" className="mt-4">
          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardHeader><CardTitle className="text-base">وظایف</CardTitle></CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">{formatPersianNumber(project._count.tasks)}</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle className="text-base">اسپرینت‌ها</CardTitle></CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">{formatPersianNumber(project.sprints.length)}</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle className="text-base">اپیک‌ها</CardTitle></CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">{formatPersianNumber(project.epics.length)}</p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
