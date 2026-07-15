"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { updateTeam } from "@/actions/department.actions";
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
  name: z.string().min(1, "نام تیم الزامی است"),
  description: z.string().optional(),
  leaderId: z.string().optional(),
  capacity: z.coerce.number(),
});

type FormData = z.infer<typeof schema>;

interface EditTeamDialogProps {
  team: {
    id: string;
    name: string;
    description: string | null;
    leaderId: string | null;
    capacity: number;
  };
  users: { id: string; name: string }[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function EditTeamDialog({ team, users, open, onOpenChange }: EditTeamDialogProps) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, setValue, watch, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  useEffect(() => {
    if (open) {
      reset({
        name: team.name,
        description: team.description || "",
        leaderId: team.leaderId || undefined,
        capacity: team.capacity,
      });
      setError("");
    }
  }, [open, team, reset]);

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    setError("");
    const result = await updateTeam(team.id, {
      name: data.name,
      description: data.description,
      leaderId: data.leaderId || null,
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
        <DialogHeader><DialogTitle>ویرایش تیم</DialogTitle></DialogHeader>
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
            <Label>سرپرست</Label>
            <Select
              value={watch("leaderId") || "none"}
              onValueChange={(v) => setValue("leaderId", v === "none" ? undefined : v)}
            >
              <SelectTrigger><SelectValue placeholder="انتخاب سرپرست" /></SelectTrigger>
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
            {loading ? "در حال ذخیره..." : "ذخیره تغییرات"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
