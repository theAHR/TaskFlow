import { requirePermission } from "@/lib/session";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function AdminSettingsPage() {
  await requirePermission("MANAGE_USERS");

  return (
    <div>
      <PageHeader title="تنظیمات سیستم" description="پیکربندی TaskFlow" />
      <Card>
        <CardHeader><CardTitle>اطلاعات سیستم</CardTitle></CardHeader>
        <CardContent className="space-y-2 text-sm">
          <p><strong>نام:</strong> تسک‌فلو (TaskFlow)</p>
          <p><strong>نسخه:</strong> ۱.۰.۰</p>
          <p><strong>زبان:</strong> فارسی (RTL)</p>
          <p className="text-muted-foreground mt-4">
            تنظیمات پیشرفته در نسخه‌های آینده اضافه خواهد شد.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
