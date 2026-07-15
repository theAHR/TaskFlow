"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { updateDepartment } from "@/actions/department.actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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

const schema = z.object({
  name: z.string().min(1, "نام دپارتمان الزامی است"),
  description: z.string().optional(),
  managerId: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

interface EditDepartmentDialogProps {
  department: {
    id: string;
    name: string;
    description: string | null;
    managerId: string | null;
  };
  users: { id: string; name: string }[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function EditDepartmentDialog({ department, users, open, onOpenChange }: EditDepartmentDialogProps) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, setValue, watch, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  useEffect(() => {
    if (open) {
      reset({
        name: department.name,
        description: department.description || "",
        managerId: department.managerId || undefined,
      });
      setError("");
    }
  }, [open, department, reset]);

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    setError("");
    const result = await updateDepartment(department.id, {
      name: data.name,
      description: data.description,
      managerId: data.managerId || null,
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
        <DialogHeader><DialogTitle>ویرایش دپارتمان</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label>نام</Label>
            <Input {...register("name")} />
            {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
          </div>
          <div className="space-y-2">
            <Label>توضیحات</Label>
            <Textarea {...register("description")} />
          </div>
          <div className="space-y-2">
            <Label>مدیر</Label>
            <Select
              value={watch("managerId") || "none"}
              onValueChange={(v) => setValue("managerId", v === "none" ? undefined : v)}
            >
              <SelectTrigger><SelectValue placeholder="انتخاب مدیر" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="none">بدون مدیر</SelectItem>
                {users.map((u) => (
                  <SelectItem key={u.id} value={u.id}>{u.name}</SelectItem>
                ))}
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
