import Link from "next/link";
import { requireAuth } from "@/lib/session";
import { getProjects } from "@/actions/project.actions";
import { getDepartments } from "@/actions/department.actions";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge, PriorityBadge } from "@/components/shared/status-badge";
import { UserAvatar } from "@/components/shared/user-avatar";
import { CreateProjectDialog } from "@/features/projects/create-project-dialog";
import { ProjectActions } from "@/features/projects/project-actions";
import { formatPersianNumber } from "@/lib/utils";
import { FolderKanban, ListTodo, Zap } from "lucide-react";
import { hasPermission, PROJECT_CARD_COLORS } from "@/lib/constants";
import { cn } from "@/lib/utils";

export default async function ProjectsPage() {
  const user = await requireAuth();
  const projects = await getProjects();
  const departments = await getDepartments();
  const canManage = hasPermission(user.role, "MANAGE_PROJECTS");

  return (
    <div>
      <PageHeader
        title="پروژه‌ها"
        description="مدیریت و پیگیری پروژه‌های سازمان"
        actions={canManage ? <CreateProjectDialog departments={departments} /> : undefined}
      />

      {projects.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="پروژه‌ای یافت نشد"
          description="اولین پروژه خود را ایجاد کنید"
          action={canManage ? <CreateProjectDialog departments={departments} /> : undefined}
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((project, index) => (
            <div
              key={project.id}
              className={cn(
                "relative rounded-lg border border-s-4 bg-card p-4 elevation-1 transition-shadow hover:elevation-2 h-full",
                PROJECT_CARD_COLORS[index % PROJECT_CARD_COLORS.length]
              )}
            >
              {canManage && (
                <div className="absolute top-2 end-2 z-10">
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
                </div>
              )}
              <Link href={`/projects/${project.id}`} className="block">
                <div className="flex items-center justify-between mb-3 pe-8">
                  <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-muted text-primary">
                    {project.key}
                  </span>
                  <StatusBadge status={project.status} type="project" />
                </div>
                <h3 className="text-base font-semibold mb-2">{project.name}</h3>
                {project.description && (
                  <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{project.description}</p>
                )}
                <div className="flex items-center justify-between mb-3">
                  <PriorityBadge priority={project.priority} />
                  <span className="text-xs text-muted-foreground">{project.department.name}</span>
                </div>
                <div className="flex items-center justify-between pt-3 border-t">
                  <div className="flex items-center gap-2">
                    <UserAvatar name={project.owner.name} avatar={project.owner.avatar} className="h-6 w-6" />
                    <span className="text-xs text-muted-foreground">{project.owner.name}</span>
                  </div>
                  <div className="flex gap-3 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <ListTodo className="h-3.5 w-3.5" />
                      {formatPersianNumber(project._count.tasks)}
                    </span>
                    <span className="flex items-center gap-1">
                      <Zap className="h-3.5 w-3.5" />
                      {formatPersianNumber(project._count.sprints)}
                    </span>
                  </div>
                </div>
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
