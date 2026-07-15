"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { createDepartment } from "@/actions/department.actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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

const schema = z.object({
  name: z.string().min(1, "نام دپارتمان الزامی است"),
  description: z.string().optional(),
  managerId: z.string().optional(),
});

interface CreateDepartmentDialogProps {
  users: { id: string; name: string }[];
  trigger?: React.ReactNode;
}

export function CreateDepartmentDialog({ users, trigger }: CreateDepartmentDialogProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, setValue, reset, formState: { errors } } = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: z.infer<typeof schema>) => {
    setLoading(true);
    setError("");
    const result = await createDepartment(data);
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
        {trigger || <Button><Plus className="h-4 w-4" /> دپارتمان جدید</Button>}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>ایجاد دپارتمان جدید</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label>نام</Label>
            <Input {...register("name")} placeholder="نام دپارتمان" />
            {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
          </div>
          <div className="space-y-2">
            <Label>توضیحات</Label>
            <Textarea {...register("description")} placeholder="توضیحات" />
          </div>
          <div className="space-y-2">
            <Label>مدیر</Label>
            <Select onValueChange={(v) => setValue("managerId", v === "none" ? undefined : v)}>
              <SelectTrigger><SelectValue placeholder="انتخاب مدیر (اختیاری)" /></SelectTrigger>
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
            {loading ? "در حال ایجاد..." : "ایجاد دپارتمان"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
