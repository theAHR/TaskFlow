"use client";

import { useState } from "react";
import { deleteTeam } from "@/actions/department.actions";
import { EntityActionsMenu } from "@/components/shared/entity-actions-menu";
import { ConfirmDeleteDialog } from "@/components/shared/confirm-delete-dialog";
import { EditTeamDialog } from "./edit-team-dialog";

interface TeamActionsProps {
  team: {
    id: string;
    name: string;
    description: string | null;
    leaderId: string | null;
    capacity: number;
  };
  users: { id: string; name: string }[];
}

export function TeamActions({ team, users }: TeamActionsProps) {
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  return (
    <>
      <EntityActionsMenu onEdit={() => setEditOpen(true)} onDelete={() => setDeleteOpen(true)} />
      <EditTeamDialog team={team} users={users} open={editOpen} onOpenChange={setEditOpen} />
      <ConfirmDeleteDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="حذف تیم"
        description={`آیا از حذف «${team.name}» مطمئن هستید؟`}
        onConfirm={() => deleteTeam(team.id)}
        redirectTo="/teams"
      />
    </>
  );
}
