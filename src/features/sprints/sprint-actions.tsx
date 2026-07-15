"use client";

import { useState } from "react";
import { deleteSprint } from "@/actions/sprint.actions";
import { EntityActionsMenu } from "@/components/shared/entity-actions-menu";
import { ConfirmDeleteDialog } from "@/components/shared/confirm-delete-dialog";
import { EditSprintDialog } from "./edit-sprint-dialog";

interface SprintActionsProps {
  sprint: {
    id: string;
    name: string;
    goal: string | null;
    startDate: Date | null;
    endDate: Date | null;
    capacity: number;
  };
}

export function SprintActions({ sprint }: SprintActionsProps) {
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  return (
    <>
      <EntityActionsMenu onEdit={() => setEditOpen(true)} onDelete={() => setDeleteOpen(true)} />
      <EditSprintDialog sprint={sprint} open={editOpen} onOpenChange={setEditOpen} />
      <ConfirmDeleteDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="حذف اسپرینت"
        description={`آیا از حذف «${sprint.name}» مطمئن هستید؟ وظایف از اسپرینت جدا می‌شوند.`}
        onConfirm={() => deleteSprint(sprint.id)}
      />
    </>
  );
}
