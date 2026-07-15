import { requirePermission } from "@/lib/session";
import { getProjects } from "@/actions/project.actions";
import { getDashboardStats, getDepartmentPerformance } from "@/services/analytics.service";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { StatusPieChart } from "@/features/analytics/charts";
import { TASK_STATUS_LABELS } from "@/lib/constants";
import { getTasksByStatus } from "@/services/analytics.service";
import { formatPersianNumber } from "@/lib/utils";
import { FolderKanban, Users, CheckCircle2, AlertTriangle } from "lucide-react";

export default async function AnalyticsPage() {
  await requirePermission("VIEW_ANALYTICS");
  const stats = await getDashboardStats();
  const departments = await getDepartmentPerformance();
  const projects = await getProjects();

  const firstProject = projects[0];
  const statusData = firstProject
    ? (await getTasksByStatus(firstProject.id))
        .filter((s) => s.count > 0)
        .map((s) => ({ name: TASK_STATUS_LABELS[s.status], value: s.count }))
    : [];

  return (
    <div>
      <PageHeader title="تحلیل‌ها" description="گزارش‌ها و آمار عملکرد سازمان" />

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-6">
        <StatCard title="پروژه‌ها" value={stats.totalProjects} icon={FolderKanban} />
        <StatCard title="کاربران" value={stats.activeUsers} icon={Users} />
        <StatCard title="تکمیل شده" value={stats.completedTasks} icon={CheckCircle2} />
        <StatCard title="تأخیردار" value={stats.delayedTasks} icon={AlertTriangle} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>توزیع وضعیت وظایف</CardTitle>
          </CardHeader>
          <CardContent>
            {statusData.length > 0 ? (
              <StatusPieChart data={statusData} />
            ) : (
              <p className="text-sm text-muted-foreground text-center py-12">داده‌ای موجود نیست</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>عملکرد دپارتمان‌ها</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {departments.map((dept) => (
              <div key={dept.id} className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">{dept.name}</span>
                  <span>{formatPersianNumber(dept.completionRate)}٪</span>
                </div>
                <Progress value={dept.completionRate} className="h-2" />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
