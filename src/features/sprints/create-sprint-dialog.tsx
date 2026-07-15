"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { createSprint } from "@/actions/sprint.actions";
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
import { Plus } from "lucide-react";

const schema = z.object({
  name: z.string().min(1, "نام اسپرینت الزامی است"),
  goal: z.string().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  capacity: z.coerce.number().optional(),
});

interface CreateSprintDialogProps {
  projectId: string;
  trigger?: React.ReactNode;
}

export function CreateSprintDialog({ projectId, trigger }: CreateSprintDialogProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: z.infer<typeof schema>) => {
    setLoading(true);
    setError("");
    const result = await createSprint({ ...data, projectId, capacity: data.capacity ?? 0 });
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
        {trigger || <Button><Plus className="h-4 w-4" /> اسپرینت جدید</Button>}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>ایجاد اسپرینت جدید</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label>نام</Label>
            <Input {...register("name")} placeholder="اسپرینت ۱" />
            {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
          </div>
          <div className="space-y-2">
            <Label>هدف</Label>
            <Textarea {...register("goal")} placeholder="هدف اسپرینت" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>تاریخ شروع</Label>
              <Input type="date" {...register("startDate")} dir="ltr" />
            </div>
            <div className="space-y-2">
              <Label>تاریخ پایان</Label>
              <Input type="date" {...register("endDate")} dir="ltr" />
            </div>
          </div>
          <div className="space-y-2">
            <Label>ظرفیت (SP)</Label>
            <Input type="number" min={0} {...register("capacity")} />
          </div>
          {error && <p className="text-sm text-destructive">{error}</p>}
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "در حال ایجاد..." : "ایجاد اسپرینت"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
