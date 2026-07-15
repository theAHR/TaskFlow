"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { createTeam } from "@/actions/department.actions";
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
  name: z.string().min(1, "نام تیم الزامی است"),
  description: z.string().optional(),
  departmentId: z.string().min(1, "دپارتمان الزامی است"),
  leaderId: z.string().optional(),
  capacity: z.coerce.number().default(40),
});

interface CreateTeamDialogProps {
  departments: { id: string; name: string }[];
  users: { id: string; name: string }[];
  trigger?: React.ReactNode;
}

export function CreateTeamDialog({ departments, users, trigger }: CreateTeamDialogProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, setValue, reset, formState: { errors } } = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { capacity: 40 },
  });

  const onSubmit = async (data: z.infer<typeof schema>) => {
    setLoading(true);
    setError("");
    const result = await createTeam(data);
    if (result.success) {
      setOpen(false);
      reset({ capacity: 40 });
      router.refresh();
    } else {
      setError(result.error || "خطا");
    }
    setLoading(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || <Button><Plus className="h-4 w-4" /> تیم جدید</Button>}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>ایجاد تیم جدید</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label>نام</Label>
            <Input {...register("name")} placeholder="نام تیم" />
            {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
          </div>
          <div className="space-y-2">
            <Label>توضیحات</Label>
            <Textarea {...register("description")} />
          </div>
          <div className="space-y-2">
            <Label>دپارتمان *</Label>
            <Select onValueChange={(v) => setValue("departmentId", v)}>
              <SelectTrigger><SelectValue placeholder="انتخاب دپارتمان" /></SelectTrigger>
              <SelectContent>
                {departments.map((d) => (
                  <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.departmentId && <p className="text-sm text-destructive">{errors.departmentId.message}</p>}
          </div>
          <div className="space-y-2">
            <Label>سرپرست</Label>
            <Select onValueChange={(v) => setValue("leaderId", v === "none" ? undefined : v)}>
              <SelectTrigger><SelectValue placeholder="انتخاب سرپرست (اختیاری)" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="none">بدون سرپرست</SelectItem>
                {users.map((u) => (
                  <SelectItem key={u.id} value={u.id}>{u.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>ظرفیت (ساعت)</Label>
            <Input type="number" min={0} {...register("capacity")} />
          </div>
          {error && <p className="text-sm text-destructive">{error}</p>}
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "در حال ایجاد..." : "ایجاد تیم"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
