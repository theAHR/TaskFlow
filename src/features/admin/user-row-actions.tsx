"use client";

import { useState } from "react";
import { UserRole } from "@prisma/client";
import { deleteUser } from "@/actions/user.actions";
import { EntityActionsMenu } from "@/components/shared/entity-actions-menu";
import { ConfirmDeleteDialog } from "@/components/shared/confirm-delete-dialog";
import { EditUserDialog } from "./edit-user-dialog";

interface UserRowActionsProps {
  user: {
    id: string;
    name: string;
    role: UserRole;
    departmentId: string | null;
    isActive: boolean;
  };
  departments: { id: string; name: string }[];
}

export function UserRowActions({ user, departments }: UserRowActionsProps) {
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  return (
    <>
      <EntityActionsMenu onEdit={() => setEditOpen(true)} onDelete={() => setDeleteOpen(true)} />
      <EditUserDialog
        user={user}
        departments={departments}
        open={editOpen}
        onOpenChange={setEditOpen}
      />
      <ConfirmDeleteDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="حذف کاربر"
        description={`آیا از حذف «${user.name}» مطمئن هستید؟ این عمل قابل بازگشت نیست.`}
        onConfirm={() => deleteUser(user.id)}
      />
    </>
  );
}
