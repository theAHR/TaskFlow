import { requirePermission } from "@/lib/session";
import { getUsers } from "@/actions/user.actions";
import { getDepartments } from "@/actions/department.actions";
import { PageHeader } from "@/components/shared/page-header";
import { DataTable, DataTableRow, DataTableCell } from "@/components/shared/data-table";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Badge } from "@/components/ui/badge";
import { CreateUserDialog } from "@/features/admin/create-user-dialog";
import { UserRowActions } from "@/features/admin/user-row-actions";
import { ROLE_LABELS, ROLE_BADGE_STYLES } from "@/lib/constants";
import { formatPersianNumber } from "@/lib/utils";

const USER_COLUMNS = [
  { header: "کاربر", width: "28%", align: "start" as const },
  { header: "نقش", width: "16%", align: "center" as const },
  { header: "دپارتمان", width: "16%", align: "center" as const },
  { header: "وظایف", width: "10%", align: "center" as const },
  { header: "وضعیت", width: "12%", align: "center" as const },
  { header: "عملیات", width: "10%", align: "center" as const },
];

export default async function AdminUsersPage() {
  await requirePermission("MANAGE_USERS");
  const users = await getUsers();
  const departments = await getDepartments();

  return (
    <div>
      <PageHeader
        title="مدیریت کاربران"
        description="ایجاد و مدیریت حساب‌های کاربری"
        actions={<CreateUserDialog departments={departments} />}
      />

      <DataTable columns={USER_COLUMNS}>
        {users.map((user) => (
          <DataTableRow key={user.id}>
            <DataTableCell>
              <div className="flex items-center gap-3 min-w-0">
                <UserAvatar name={user.name} avatar={user.avatar} />
                <div className="min-w-0">
                  <p className="text-sm font-medium truncate">{user.name}</p>
                  <p className="text-xs text-muted-foreground truncate" dir="ltr">
                    {user.email}
                  </p>
                </div>
              </div>
            </DataTableCell>
            <DataTableCell align="center">
              <div className="flex justify-center">
                <Badge variant="outline" className={ROLE_BADGE_STYLES[user.role]}>{ROLE_LABELS[user.role]}</Badge>
              </div>
            </DataTableCell>
            <DataTableCell align="center">
              <span className="text-sm">{user.department?.name || "—"}</span>
            </DataTableCell>
            <DataTableCell align="center">
              <span className="text-sm font-medium">{formatPersianNumber(user._count.assignedTasks)}</span>
            </DataTableCell>
            <DataTableCell align="center">
              <div className="flex justify-center">
                <Badge variant={user.isActive ? "default" : "destructive"}>
                  {user.isActive ? "فعال" : "غیرفعال"}
                </Badge>
              </div>
            </DataTableCell>
            <DataTableCell align="center">
              <div className="flex justify-center">
                <UserRowActions
                  user={{
                    id: user.id,
                    name: user.name,
                    role: user.role,
                    departmentId: user.departmentId,
                    isActive: user.isActive,
                  }}
                  departments={departments}
                />
              </div>
            </DataTableCell>
          </DataTableRow>
        ))}
      </DataTable>
    </div>
  );
}
