import { notFound } from "next/navigation";
import { requireAuth } from "@/lib/session";
import { getDepartmentById } from "@/actions/department.actions";
import { getActiveUsers } from "@/actions/user.actions";
import { PageHeader } from "@/components/shared/page-header";
import { UserAvatar } from "@/components/shared/user-avatar";
import { StatusBadge } from "@/components/shared/status-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DepartmentActions } from "@/features/departments/department-actions";
import { ROLE_LABELS, ROLE_BADGE_STYLES, hasPermission } from "@/lib/constants";
import { formatPersianNumber } from "@/lib/utils";

interface DepartmentPageProps {
  params: Promise<{ id: string }>;
}

export default async function DepartmentPage({ params }: DepartmentPageProps) {
  const user = await requireAuth();
  const { id } = await params;
  const department = await getDepartmentById(id);
  if (!department) notFound();

  const canManage = hasPermission(user.role, "MANAGE_DEPARTMENTS");
  const users = canManage ? await getActiveUsers() : [];

  return (
    <div>
      <PageHeader
        title={department.name}
        description={department.description || undefined}
        actions={
          canManage ? (
            <DepartmentActions
              department={{
                id: department.id,
                name: department.name,
                description: department.description,
                managerId: department.managerId,
              }}
              users={users}
            />
          ) : undefined
        }
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle className="text-base">اعضا ({formatPersianNumber(department.members.length)})</CardTitle></CardHeader>
          <CardContent>
            {department.members.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">عضوی یافت نشد</p>
            ) : (
              <div className="space-y-3">
                {department.members.map((member) => (
                  <div key={member.id} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <UserAvatar name={member.name} avatar={member.avatar} />
                      <div>
                        <p className="text-sm font-medium">{member.name}</p>
                        <p className="text-xs text-muted-foreground">{member.email}</p>
                      </div>
                    </div>
                    <Badge variant="outline" className={ROLE_BADGE_STYLES[member.role]}>{ROLE_LABELS[member.role]}</Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">تیم‌ها ({formatPersianNumber(department.teams.length)})</CardTitle></CardHeader>
          <CardContent>
            {department.teams.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">تیمی یافت نشد</p>
            ) : (
              <div className="space-y-3">
                {department.teams.map((team) => (
                  <div key={team.id} className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium">{team.name}</p>
                      {team.leader && (
                        <p className="text-xs text-muted-foreground">سرپرست: {team.leader.name}</p>
                      )}
                    </div>
                    <span className="text-xs text-muted-foreground">{formatPersianNumber(team._count.members)} عضو</span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader><CardTitle className="text-base">پروژه‌ها ({formatPersianNumber(department.projects.length)})</CardTitle></CardHeader>
          <CardContent>
            {department.projects.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">پروژه‌ای یافت نشد</p>
            ) : (
              <div className="space-y-3">
                {department.projects.map((project) => (
                  <div key={project.id} className="flex items-center justify-between">
                    <p className="text-sm font-medium">{project.name}</p>
                    <div className="flex items-center gap-2">
                      <StatusBadge status={project.status} type="project" />
                      <span className="text-xs text-muted-foreground">{formatPersianNumber(project._count.tasks)} وظیفه</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
