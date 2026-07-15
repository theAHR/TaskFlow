import Link from "next/link";
import { requireAuth } from "@/lib/session";
import { getTeams, getDepartments } from "@/actions/department.actions";
import { getActiveUsers } from "@/actions/user.actions";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CreateTeamDialog } from "@/features/teams/create-team-dialog";
import { TeamActions } from "@/features/teams/team-actions";
import { formatPersianNumber } from "@/lib/utils";
import { hasPermission } from "@/lib/constants";
import { Users } from "lucide-react";

export default async function TeamsPage() {
  const user = await requireAuth();
  const canManage = hasPermission(user.role, "MANAGE_TEAMS");
  const [teams, departments, users] = await Promise.all([
    getTeams(),
    canManage ? getDepartments() : Promise.resolve([]),
    canManage ? getActiveUsers() : Promise.resolve([]),
  ]);

  return (
    <div>
      <PageHeader
        title="تیم‌ها"
        description="مدیریت تیم‌های سازمان"
        actions={
          canManage ? (
            <CreateTeamDialog
              departments={departments.map((d) => ({ id: d.id, name: d.name }))}
              users={users}
            />
          ) : undefined
        }
      />

      {teams.length === 0 ? (
        <EmptyState
          icon={Users}
          title="تیمی یافت نشد"
          description="اولین تیم خود را ایجاد کنید"
          action={
            canManage ? (
              <CreateTeamDialog
                departments={departments.map((d) => ({ id: d.id, name: d.name }))}
                users={users}
              />
            ) : undefined
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {teams.map((team) => (
            <Card key={team.id} className="hover:shadow-md transition-shadow h-full relative">
              {canManage && (
                <div className="absolute top-2 end-2 z-10">
                  <TeamActions
                    team={{
                      id: team.id,
                      name: team.name,
                      description: team.description,
                      leaderId: team.leaderId,
                      capacity: team.capacity,
                    }}
                    users={users}
                  />
                </div>
              )}
              <Link href={`/teams/${team.id}`}>
                <CardHeader>
                  <CardTitle className="text-lg pe-8">{team.name}</CardTitle>
                  <p className="text-sm text-muted-foreground">{team.department.name}</p>
                </CardHeader>
                <CardContent className="space-y-3">
                  {team.leader && (
                    <div className="flex items-center gap-2">
                      <UserAvatar name={team.leader.name} avatar={team.leader.avatar} className="h-6 w-6" />
                      <span className="text-sm">سرپرست: {team.leader.name}</span>
                    </div>
                  )}
                  <div className="flex gap-4 text-xs text-muted-foreground">
                    <span>{formatPersianNumber(team._count.members)} عضو</span>
                    <span>{formatPersianNumber(team._count.projects)} پروژه</span>
                    <span>ظرفیت: {formatPersianNumber(team.capacity)}</span>
                  </div>
                </CardContent>
              </Link>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
