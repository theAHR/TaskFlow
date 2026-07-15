"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ProjectStatus, ProjectPriority } from "@prisma/client";
import { updateProject } from "@/actions/project.actions";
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
import { PROJECT_STATUS_LABELS, PROJECT_PRIORITY_LABELS } from "@/lib/constants";

const schema = z.object({
  name: z.string().min(1, "نام پروژه الزامی است"),
  description: z.string().optional(),
  status: z.nativeEnum(ProjectStatus),
  priority: z.nativeEnum(ProjectPriority),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  gitRepo: z.string().optional(),
  deploymentUrl: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

interface EditProjectDialogProps {
  project: {
    id: string;
    name: string;
    description: string | null;
    status: ProjectStatus;
    priority: ProjectPriority;
    startDate: Date | null;
    endDate: Date | null;
    gitRepo: string | null;
    deploymentUrl: string | null;
  };
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function EditProjectDialog({ project, open, onOpenChange }: EditProjectDialogProps) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, setValue, watch, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  useEffect(() => {
    if (open) {
      reset({
        name: project.name,
        description: project.description || "",
        status: project.status,
        priority: project.priority,
        startDate: project.startDate ? project.startDate.toISOString().split("T")[0] : "",
        endDate: project.endDate ? project.endDate.toISOString().split("T")[0] : "",
        gitRepo: project.gitRepo || "",
        deploymentUrl: project.deploymentUrl || "",
      });
      setError("");
    }
  }, [open, project, reset]);

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    setError("");
    const result = await updateProject(project.id, {
      name: data.name,
      description: data.description,
      status: data.status,
      priority: data.priority,
      startDate: data.startDate || null,
      endDate: data.endDate || null,
      gitRepo: data.gitRepo,
      deploymentUrl: data.deploymentUrl,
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
          <DialogTitle>ویرایش پروژه</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label>نام پروژه</Label>
            <Input {...register("name")} />
            {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
          </div>
          <div className="space-y-2">
            <Label>توضیحات</Label>
            <Textarea {...register("description")} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>وضعیت</Label>
              <Select value={watch("status")} onValueChange={(v) => setValue("status", v as ProjectStatus)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(PROJECT_STATUS_LABELS).map(([key, label]) => (
                    <SelectItem key={key} value={key}>{label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>اولویت</Label>
              <Select value={watch("priority")} onValueChange={(v) => setValue("priority", v as ProjectPriority)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(PROJECT_PRIORITY_LABELS).map(([key, label]) => (
                    <SelectItem key={key} value={key}>{label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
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
            <Label>مخزن Git</Label>
            <Input {...register("gitRepo")} dir="ltr" placeholder="https://github.com/..." />
          </div>
          <div className="space-y-2">
            <Label>آدرس استقرار</Label>
            <Input {...register("deploymentUrl")} dir="ltr" placeholder="https://..." />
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
