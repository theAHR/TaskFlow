"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { TaskType, TaskPriority } from "@prisma/client";
import { createTask } from "@/actions/task.actions";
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
import { TASK_TYPE_LABELS, TASK_PRIORITY_LABELS } from "@/lib/constants";

const schema = z.object({
  title: z.string().min(1, "عنوان الزامی است"),
  description: z.string().optional(),
  type: z.nativeEnum(TaskType).default("TASK"),
  priority: z.nativeEnum(TaskPriority).default("MEDIUM"),
  projectId: z.string().min(1, "پروژه الزامی است"),
  assigneeId: z.string().optional(),
  sprintId: z.string().optional(),
  storyPoints: z.coerce.number().optional(),
  dueDate: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

interface CreateTaskDialogProps {
  projects: { id: string; name: string; key: string }[];
  users: { id: string; name: string }[];
  projectId?: string;
  sprints?: { id: string; name: string; status: string }[];
  defaultSprintId?: string;
  trigger?: React.ReactNode;
}

export function CreateTaskDialog({
  projects,
  users,
  projectId: fixedProjectId,
  sprints: initialSprints = [],
  defaultSprintId,
  trigger,
}: CreateTaskDialogProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [sprints, setSprints] = useState(initialSprints);

  const { register, handleSubmit, setValue, reset, watch, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      type: "TASK",
      priority: "MEDIUM",
      projectId: fixedProjectId || "",
      sprintId: defaultSprintId || "",
    },
  });

  const watchedProjectId = watch("projectId");

  useEffect(() => {
    const pid = fixedProjectId || watchedProjectId;
    if (!pid) {
      setSprints([]);
      return;
    }
    if (fixedProjectId && initialSprints.length > 0) {
      setSprints(initialSprints);
      return;
    }
    getSprints(pid).then((data) =>
      setSprints(data.map((s) => ({ id: s.id, name: s.name, status: s.status })))
    );
  }, [watchedProjectId, fixedProjectId]);

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    setError("");
    const result = await createTask({
      ...data,
      assigneeId: data.assigneeId || undefined,
      sprintId: data.sprintId || undefined,
      storyPoints: data.storyPoints || undefined,
      dueDate: data.dueDate || undefined,
    });
    if (result.success) {
      setOpen(false);
      reset({
        type: "TASK",
        priority: "MEDIUM",
        projectId: fixedProjectId || "",
        sprintId: defaultSprintId || "",
      });
      router.refresh();
    } else {
      setError(result.error || "خطا");
    }
    setLoading(false);
  };

  const handleOpenChange = (isOpen: boolean) => {
    setOpen(isOpen);
    if (isOpen && fixedProjectId) {
      setValue("projectId", fixedProjectId);
      if (defaultSprintId) setValue("sprintId", defaultSprintId);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        {trigger || (
          <Button>
            <Plus className="h-4 w-4" />
            وظیفه جدید
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>ایجاد وظیفه جدید</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label>عنوان *</Label>
            <Input {...register("title")} placeholder="عنوان وظیفه" />
            {errors.title && <p className="text-sm text-destructive">{errors.title.message}</p>}
          </div>

          <div className="space-y-2">
            <Label>توضیحات</Label>
            <Textarea {...register("description")} placeholder="توضیحات وظیفه" rows={3} />
          </div>

          {!fixedProjectId && (
            <div className="space-y-2">
              <Label>پروژه *</Label>
              <Select
                onValueChange={(v) => {
                  setValue("projectId", v);
                  setValue("sprintId", "");
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="انتخاب پروژه" />
                </SelectTrigger>
                <SelectContent>
                  {projects.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.key} — {p.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.projectId && <p className="text-sm text-destructive">{errors.projectId.message}</p>}
            </div>
          )}

          {fixedProjectId && (
            <input type="hidden" {...register("projectId")} />
          )}

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>نوع</Label>
              <Select defaultValue="TASK" onValueChange={(v) => setValue("type", v as TaskType)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(TASK_TYPE_LABELS).map(([key, label]) => (
                    <SelectItem key={key} value={key}>{label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>اولویت</Label>
              <Select defaultValue="MEDIUM" onValueChange={(v) => setValue("priority", v as TaskPriority)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(TASK_PRIORITY_LABELS).map(([key, label]) => (
                    <SelectItem key={key} value={key}>{label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label>مسئول</Label>
            <Select onValueChange={(v) => setValue("assigneeId", v === "none" ? undefined : v)}>
              <SelectTrigger>
                <SelectValue placeholder="انتخاب مسئول (اختیاری)" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">بدون مسئول</SelectItem>
                {users.map((u) => (
                  <SelectItem key={u.id} value={u.id}>{u.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {sprints.length > 0 && (
            <div className="space-y-2">
              <Label>اسپرینت</Label>
              <Select
                defaultValue={defaultSprintId || ""}
                onValueChange={(v) => setValue("sprintId", v === "none" ? undefined : v)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="انتخاب اسپرینت (اختیاری)" />
                </SelectTrigger>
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
              <Input type="number" min={0} {...register("storyPoints")} placeholder="مثلاً ۳" />
            </div>
            <div className="space-y-2">
              <Label>مهلت</Label>
              <Input type="date" {...register("dueDate")} dir="ltr" />
            </div>
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "در حال ایجاد..." : "ایجاد وظیفه"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
