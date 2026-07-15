import { requireAuth } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { Card, CardContent } from "@/components/ui/card";
import { formatRelativeTime } from "@/lib/date";
import { Bell } from "lucide-react";
import Link from "next/link";

export default async function NotificationsPage() {
  const user = await requireAuth();

  const notifications = await prisma.notification.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return (
    <div>
      <PageHeader title="اعلان‌ها" description="اعلان‌ها و پیام‌های سیستم" />

      {notifications.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="اعلانی وجود ندارد"
          description="وقتی فعالیتی در پروژه‌ها رخ دهد، اینجا نمایش داده می‌شود"
        />
      ) : (
        <div className="space-y-2">
          {notifications.map((notification) => (
            <Link key={notification.id} href={notification.link || "#"}>
              <Card className={`hover:shadow-sm transition-shadow ${!notification.isRead ? "border-primary/50 bg-primary/5" : ""}`}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm font-medium">{notification.title}</p>
                      <p className="text-sm text-muted-foreground mt-0.5">{notification.message}</p>
                    </div>
                    <span className="text-xs text-muted-foreground whitespace-nowrap">
                      {formatRelativeTime(notification.createdAt)}
                    </span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
