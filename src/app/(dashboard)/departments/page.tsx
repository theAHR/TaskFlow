import { requireAuth } from "@/lib/session";
import { getDepartments } from "@/actions/department.actions";
import { getActiveUsers } from "@/actions/user.actions";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CreateDepartmentDialog } from "@/features/departments/create-department-dialog";
import { DepartmentActions } from "@/features/departments/department-actions";
import { formatPersianNumber } from "@/lib/utils";
import { hasPermission } from "@/lib/constants";
import { Building2 } from "lucide-react";
import Link from "next/link";

export default async function DepartmentsPage() {
  const user = await requireAuth();
  const canManage = hasPermission(user.role, "MANAGE_DEPARTMENTS");
  const [departments, users] = await Promise.all([
    getDepartments(),
    canManage ? getActiveUsers() : Promise.resolve([]),
  ]);

  return (
    <div>
      <PageHeader
        title="دپارتمان‌ها"
        description="مدیریت دپارتمان‌های سازمان"
        actions={canManage ? <CreateDepartmentDialog users={users} /> : undefined}
      />

      {departments.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="دپارتمانی یافت نشد"
          description="اولین دپارتمان خود را ایجاد کنید"
          action={canManage ? <CreateDepartmentDialog users={users} /> : undefined}
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {departments.map((dept) => (
            <Card key={dept.id} className="hover:shadow-md transition-shadow h-full relative">
              {canManage && (
                <div className="absolute top-2 end-2 z-10">
                  <DepartmentActions
                    department={{
                      id: dept.id,
                      name: dept.name,
                      description: dept.description,
                      managerId: dept.managerId,
                    }}
                    users={users}
                  />
                </div>
              )}
              <Link href={`/departments/${dept.id}`}>
                <CardHeader>
                  <CardTitle className="text-lg pe-8">{dept.name}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {dept.description && (
                    <p className="text-sm text-muted-foreground line-clamp-2">{dept.description}</p>
                  )}
                  {dept.manager && (
                    <div className="flex items-center gap-2">
                      <UserAvatar name={dept.manager.name} avatar={dept.manager.avatar} className="h-6 w-6" />
                      <span className="text-sm">{dept.manager.name}</span>
                    </div>
                  )}
                  <div className="flex gap-4 text-xs text-muted-foreground">
                    <span>{formatPersianNumber(dept._count.members)} عضو</span>
                    <span>{formatPersianNumber(dept._count.teams)} تیم</span>
                    <span>{formatPersianNumber(dept._count.projects)} پروژه</span>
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
