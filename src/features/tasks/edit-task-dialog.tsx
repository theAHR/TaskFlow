"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { TaskType, TaskPriority, TaskStatus } from "@prisma/client";
import { updateTask } from "@/actions/task.actions";
import { getSprints } from "@/actions/sprint.actions";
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
import {
  TASK_TYPE_LABELS,
  TASK_PRIORITY_LABELS,
  TASK_STATUS_LABELS,
} from "@/lib/constants";

const schema = z.object({
  title: z.string().min(1, "عنوان الزامی است"),
  description: z.string().optional(),
  type: z.nativeEnum(TaskType),
  status: z.nativeEnum(TaskStatus),
  priority: z.nativeEnum(TaskPriority),
  assigneeId: z.string().optional(),
  sprintId: z.string().optional(),
  storyPoints: z.coerce.number().optional(),
  dueDate: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

interface EditTaskDialogProps {
  task: {
    id: string;
    title: string;
    description: string | null;
    type: TaskType;
    status: TaskStatus;
    priority: TaskPriority;
    assigneeId: string | null;
    sprintId: string | null;
    storyPoints: number | null;
    dueDate: Date | null;
    projectId: string;
  };
  users: { id: string; name: string }[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function EditTaskDialog({ task, users, open, onOpenChange }: EditTaskDialogProps) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [sprints, setSprints] = useState<{ id: string; name: string }[]>([]);

  const { register, handleSubmit, setValue, watch, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  useEffect(() => {
    if (open) {
      reset({
        title: task.title,
        description: task.description || "",
        type: task.type,
        status: task.status,
        priority: task.priority,
        assigneeId: task.assigneeId || undefined,
        sprintId: task.sprintId || undefined,
        storyPoints: task.storyPoints || undefined,
        dueDate: task.dueDate ? task.dueDate.toISOString().split("T")[0] : "",
      });
      setError("");
      getSprints(task.projectId).then((data) =>
        setSprints(data.map((s) => ({ id: s.id, name: s.name })))
      );
    }
  }, [open, task, reset]);

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    setError("");
    const result = await updateTask(task.id, {
      title: data.title,
      description: data.description,
      type: data.type,
      status: data.status,
      priority: data.priority,
      assigneeId: data.assigneeId || null,
      sprintId: data.sprintId || null,
      storyPoints: data.storyPoints,
      dueDate: data.dueDate || null,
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
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>ویرایش وظیفه</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label>عنوان *</Label>
            <Input {...register("title")} />
            {errors.title && <p className="text-sm text-destructive">{errors.title.message}</p>}
          </div>
          <div className="space-y-2">
            <Label>توضیحات</Label>
            <Textarea {...register("description")} rows={3} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>وضعیت</Label>
              <Select value={watch("status")} onValueChange={(v) => setValue("status", v as TaskStatus)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(TASK_STATUS_LABELS).map(([key, label]) => (
                    <SelectItem key={key} value={key}>{label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>نوع</Label>
              <Select value={watch("type")} onValueChange={(v) => setValue("type", v as TaskType)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(TASK_TYPE_LABELS).map(([key, label]) => (
                    <SelectItem key={key} value={key}>{label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>اولویت</Label>
              <Select value={watch("priority")} onValueChange={(v) => setValue("priority", v as TaskPriority)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(TASK_PRIORITY_LABELS).map(([key, label]) => (
                    <SelectItem key={key} value={key}>{label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>مسئول</Label>
              <Select
                value={watch("assigneeId") || "none"}
                onValueChange={(v) => setValue("assigneeId", v === "none" ? undefined : v)}
              >
                <SelectTrigger><SelectValue placeholder="انتخاب مسئول" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">بدون مسئول</SelectItem>
                  {users.map((u) => (
                    <SelectItem key={u.id} value={u.id}>{u.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          {sprints.length > 0 && (
            <div className="space-y-2">
              <Label>اسپرینت</Label>
              <Select
                value={watch("sprintId") || "none"}
                onValueChange={(v) => setValue("sprintId", v === "none" ? undefined : v)}
              >
                <SelectTrigger><SelectValue placeholder="انتخاب اسپرینت" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">بدون اسپرینت</SelectItem>
                  {sprints.map((s) => (
                    <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>امتیاز داستان (SP)</Label>
              <Input type="number" min={0} {...register("storyPoints")} />
            </div>
            <div className="space-y-2">
              <Label>مهلت</Label>
              <Input type="date" {...register("dueDate")} dir="ltr" />
            </div>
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
