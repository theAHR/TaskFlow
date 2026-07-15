import { notFound } from "next/navigation";
import { requireAuth } from "@/lib/session";
import { getTeamById } from "@/actions/department.actions";
import { getActiveUsers } from "@/actions/user.actions";
import { PageHeader } from "@/components/shared/page-header";
import { UserAvatar } from "@/components/shared/user-avatar";
import { StatusBadge } from "@/components/shared/status-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TeamActions } from "@/features/teams/team-actions";
import { ROLE_LABELS, ROLE_BADGE_STYLES, hasPermission } from "@/lib/constants";
import { formatPersianNumber } from "@/lib/utils";

interface TeamPageProps {
  params: Promise<{ id: string }>;
}

export default async function TeamPage({ params }: TeamPageProps) {
  const user = await requireAuth();
  const { id } = await params;
  const team = await getTeamById(id);
  if (!team) notFound();

  const canManage = hasPermission(user.role, "MANAGE_TEAMS");
  const users = canManage ? await getActiveUsers() : [];

  return (
    <div>
      <PageHeader
        title={team.name}
        description={team.description || `${team.department.name}`}
        actions={
          canManage ? (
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
          ) : undefined
        }
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle className="text-base">اعضای تیم ({formatPersianNumber(team.members.length)})</CardTitle></CardHeader>
          <CardContent>
            {team.members.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">عضوی یافت نشد</p>
            ) : (
              <div className="space-y-3">
                {team.members.map(({ user: member }) => (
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
          <CardHeader><CardTitle className="text-base">پروژه‌های فعال</CardTitle></CardHeader>
          <CardContent>
            {team.projects.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">پروژه‌ای یافت نشد</p>
            ) : (
              <div className="space-y-3">
                {team.projects.map(({ project }) => (
                  <div key={project.id} className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium">{project.name}</p>
                      <p className="text-xs text-muted-foreground font-mono">{project.key}</p>
                    </div>
                    <StatusBadge status={project.status} type="project" />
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
