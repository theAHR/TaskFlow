"use client";

import { useState } from "react";
import { deleteDepartment } from "@/actions/department.actions";
import { EntityActionsMenu } from "@/components/shared/entity-actions-menu";
import { ConfirmDeleteDialog } from "@/components/shared/confirm-delete-dialog";
import { EditDepartmentDialog } from "./edit-department-dialog";

interface DepartmentActionsProps {
  department: {
    id: string;
    name: string;
    description: string | null;
    managerId: string | null;
  };
  users: { id: string; name: string }[];
}

export function DepartmentActions({ department, users }: DepartmentActionsProps) {
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  return (
    <>
      <EntityActionsMenu onEdit={() => setEditOpen(true)} onDelete={() => setDeleteOpen(true)} />
      <EditDepartmentDialog
        department={department}
        users={users}
        open={editOpen}
        onOpenChange={setEditOpen}
      />
      <ConfirmDeleteDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="حذف دپارتمان"
        description={`آیا از حذف «${department.name}» مطمئن هستید؟`}
        onConfirm={() => deleteDepartment(department.id)}
        redirectTo="/departments"
      />
    </>
  );
}
