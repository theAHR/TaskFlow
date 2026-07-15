"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { createUser } from "@/actions/user.actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus } from "lucide-react";
import { ROLE_LABELS } from "@/lib/constants";
import { UserRole } from "@prisma/client";

const schema = z.object({
  name: z.string().min(1, "نام الزامی است"),
  email: z.string().email("ایمیل نامعتبر"),
  password: z.string().min(6, "حداقل ۶ کاراکتر"),
  role: z.nativeEnum(UserRole).default("DEVELOPER"),
  departmentId: z.string().optional(),
});

interface CreateUserDialogProps {
  departments: { id: string; name: string }[];
}

export function CreateUserDialog({ departments }: CreateUserDialogProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, setValue, reset, formState: { errors } } = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { role: UserRole.DEVELOPER },
  });

  const onSubmit = async (data: z.infer<typeof schema>) => {
    setLoading(true);
    setError("");
    const result = await createUser(data);
    if (result.success) {
      setOpen(false);
      reset();
      router.refresh();
    } else {
      setError(result.error || "خطا");
    }
    setLoading(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button><Plus className="h-4 w-4" /> کاربر جدید</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>ایجاد کاربر جدید</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label>نام</Label>
            <Input {...register("name")} placeholder="نام کامل" />
            {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
          </div>
          <div className="space-y-2">
            <Label>ایمیل</Label>
            <Input {...register("email")} type="email" placeholder="user@company.ir" dir="ltr" />
            {errors.email && <p className="text-sm text-destructive">{errors.email.message}</p>}
          </div>
          <div className="space-y-2">
            <Label>رمز عبور</Label>
            <Input {...register("password")} type="password" dir="ltr" />
            {errors.password && <p className="text-sm text-destructive">{errors.password.message}</p>}
          </div>
          <div className="space-y-2">
            <Label>نقش</Label>
            <Select defaultValue="DEVELOPER" onValueChange={(v) => setValue("role", v as UserRole)}>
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
            <Select onValueChange={(v) => setValue("departmentId", v)}>
              <SelectTrigger><SelectValue placeholder="انتخاب دپارتمان" /></SelectTrigger>
              <SelectContent>
                {departments.map((d) => (
                  <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {error && <p className="text-sm text-destructive">{error}</p>}
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "در حال ایجاد..." : "ایجاد کاربر"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
