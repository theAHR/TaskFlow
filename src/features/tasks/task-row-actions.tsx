"use client";

import { useState } from "react";
import { TaskType, TaskPriority, TaskStatus } from "@prisma/client";
import { deleteTask } from "@/actions/task.actions";
import { EntityActionsMenu } from "@/components/shared/entity-actions-menu";
import { ConfirmDeleteDialog } from "@/components/shared/confirm-delete-dialog";
import { EditTaskDialog } from "./edit-task-dialog";

interface TaskRowActionsProps {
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
  redirectAfterDelete?: string;
}

export function TaskRowActions({ task, users, redirectAfterDelete }: TaskRowActionsProps) {
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  return (
    <>
      <EntityActionsMenu onEdit={() => setEditOpen(true)} onDelete={() => setDeleteOpen(true)} />
      <EditTaskDialog task={task} users={users} open={editOpen} onOpenChange={setEditOpen} />
      <ConfirmDeleteDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="حذف وظیفه"
        description={`آیا از حذف «${task.title}» مطمئن هستید؟`}
        onConfirm={() => deleteTask(task.id)}
        redirectTo={redirectAfterDelete}
      />
    </>
  );
}
