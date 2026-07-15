import { requireAuth } from "@/lib/session";
import { getDashboardStats, getDepartmentPerformance, getRecentActivity } from "@/services/analytics.service";
import { getDeveloperStats } from "@/services/analytics.service";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { UserAvatar } from "@/components/shared/user-avatar";
import { formatRelativeTime } from "@/lib/date";
import { formatPersianNumber } from "@/lib/utils";
import {
  FolderKanban,
  Users,
  CheckCircle2,
  AlertTriangle,
  ListTodo,
  Zap,
} from "lucide-react";
import { UserRole } from "@prisma/client";

export default async function DashboardPage() {
  const user = await requireAuth();

  const [stats, departments, activities, devStats] = await Promise.all([
    getDashboardStats(),
    getDepartmentPerformance(),
    getRecentActivity(8),
    user.role === UserRole.DEVELOPER ? getDeveloperStats(user.id) : Promise.resolve(null),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader
        title={`سلام، ${user.name}`}
        description="خلاصه وضعیت پروژه‌ها و تیم‌ها"
      />

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard title="پروژه‌ها" value={stats.totalProjects} icon={FolderKanban} variant={0} />
        <StatCard title="کاربران فعال" value={stats.activeUsers} icon={Users} variant={1} />
        <StatCard title="تکمیل شده" value={stats.completedTasks} icon={CheckCircle2} variant={2} />
        <StatCard title="تأخیردار" value={stats.delayedTasks} icon={AlertTriangle} variant={3} />
        <StatCard title="کل وظایف" value={stats.totalTasks} icon={ListTodo} variant={4} />
        <StatCard title="اسپرینت فعال" value={stats.activeSprints} icon={Zap} variant={5} />
      </div>

      {devStats && (
        <div className="grid gap-4 md:grid-cols-3">
          <StatCard title="وظایف من" value={devStats.assignedTasks} icon={ListTodo} variant={4} />
          <StatCard title="تکمیل شده" value={devStats.completedTasks} icon={CheckCircle2} variant={2} />
          <StatCard title="ساعات کاری" value={devStats.totalHours} icon={Zap} variant={0} description="مجموع ساعات ثبت شده" />
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="border-b pb-4">
            <CardTitle className="text-base font-semibold">عملکرد دپارتمان‌ها</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 pt-4">
            {departments.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">دپارتمانی یافت نشد</p>
            ) : (
              departments.map((dept) => (
                <div key={dept.id} className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium">{dept.name}</span>
                    <span className="font-semibold text-primary">
                      {formatPersianNumber(dept.completionRate)}٪
                    </span>
                  </div>
                  <Progress value={dept.completionRate} className="h-1.5" />
                  <div className="flex gap-4 text-xs text-muted-foreground">
                    <span>{formatPersianNumber(dept.memberCount)} عضو</span>
                    <span>{formatPersianNumber(dept.projectCount)} پروژه</span>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="border-b pb-4">
            <CardTitle className="text-base font-semibold">فعالیت‌های اخیر</CardTitle>
          </CardHeader>
          <CardContent className="pt-4">
            {activities.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">فعالیتی ثبت نشده</p>
            ) : (
              <div className="space-y-3">
                {activities.map((activity) => (
                  <div key={activity.id} className="flex items-start gap-3 rounded-md p-2 hover:bg-muted/50">
                    <UserAvatar name={activity.user.name} avatar={activity.user.avatar} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm">
                        <span className="font-medium">{activity.user.name}</span>
                        {" — "}
                        <span className="text-muted-foreground">{activity.action}</span>
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {formatRelativeTime(activity.createdAt)}
                      </p>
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
