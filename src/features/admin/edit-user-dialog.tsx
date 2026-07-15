"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { UserRole } from "@prisma/client";
import { updateUser } from "@/actions/user.actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ROLE_LABELS } from "@/lib/constants";

const schema = z.object({
  name: z.string().min(1, "نام الزامی است"),
  role: z.nativeEnum(UserRole),
  departmentId: z.string().optional(),
  isActive: z.boolean(),
});

type FormData = z.infer<typeof schema>;

interface EditUserDialogProps {
  user: {
    id: string;
    name: string;
    role: UserRole;
    departmentId: string | null;
    isActive: boolean;
  };
  departments: { id: string; name: string }[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function EditUserDialog({ user, departments, open, onOpenChange }: EditUserDialogProps) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, setValue, watch, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  useEffect(() => {
    if (open) {
      reset({
        name: user.name,
        role: user.role,
        departmentId: user.departmentId || undefined,
        isActive: user.isActive,
      });
      setError("");
    }
  }, [open, user, reset]);

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    setError("");
    const result = await updateUser(user.id, {
      name: data.name,
      role: data.role,
      departmentId: data.departmentId || null,
      isActive: data.isActive,
    });
    if (result.success) {
      onOpenChange(false);
      router.refresh();
    } else {
      setError(result.error || "خطا");
    }
    setLoading(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>ویرایش کاربر</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label>نام</Label>
            <Input {...register("name")} />
            {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
          </div>
          <div className="space-y-2">
            <Label>نقش</Label>
            <Select value={watch("role")} onValueChange={(v) => setValue("role", v as UserRole)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {Object.entries(ROLE_LABELS).map(([key, label]) => (
                  <SelectItem key={key} value={key}>{label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>دپارتمان</Label>
            <Select
              value={watch("departmentId") || "none"}
              onValueChange={(v) => setValue("departmentId", v === "none" ? undefined : v)}
            >
              <SelectTrigger><SelectValue placeholder="انتخاب دپارتمان" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="none">بدون دپارتمان</SelectItem>
                {departments.map((d) => (
                  <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>وضعیت حساب</Label>
            <Select
              value={watch("isActive") ? "active" : "inactive"}
              onValueChange={(v) => setValue("isActive", v === "active")}
            >
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="active">فعال</SelectItem>
                <SelectItem value="inactive">غیرفعال</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {error && <p className="text-sm text-destructive">{error}</p>}
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "در حال ذخیره..." : "ذخیره تغییرات"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
