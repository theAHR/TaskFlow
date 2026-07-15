"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { updateSprint } from "@/actions/sprint.actions";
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

const schema = z.object({
  name: z.string().min(1, "نام اسپرینت الزامی است"),
  goal: z.string().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  capacity: z.coerce.number().optional(),
});

type FormData = z.infer<typeof schema>;

interface EditSprintDialogProps {
  sprint: {
    id: string;
    name: string;
    goal: string | null;
    startDate: Date | null;
    endDate: Date | null;
    capacity: number;
  };
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function EditSprintDialog({ sprint, open, onOpenChange }: EditSprintDialogProps) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  useEffect(() => {
    if (open) {
      reset({
        name: sprint.name,
        goal: sprint.goal || "",
        startDate: sprint.startDate ? sprint.startDate.toISOString().split("T")[0] : "",
        endDate: sprint.endDate ? sprint.endDate.toISOString().split("T")[0] : "",
        capacity: sprint.capacity,
      });
      setError("");
    }
  }, [open, sprint, reset]);

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    setError("");
    const result = await updateSprint(sprint.id, {
      name: data.name,
      goal: data.goal,
      startDate: data.startDate || null,
      endDate: data.endDate || null,
      capacity: data.capacity,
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
        <DialogHeader><DialogTitle>ویرایش اسپرینت</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label>نام</Label>
            <Input {...register("name")} />
            {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
          </div>
          <div className="space-y-2">
            <Label>هدف</Label>
            <Textarea {...register("goal")} />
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
            {loading ? "در حال ذخیره..." : "ذخیره تغییرات"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
