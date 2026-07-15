"use client";

import { useState } from "react";
import { ProjectStatus, ProjectPriority } from "@prisma/client";
import { deleteProject } from "@/actions/project.actions";
import { EntityActionsMenu } from "@/components/shared/entity-actions-menu";
import { ConfirmDeleteDialog } from "@/components/shared/confirm-delete-dialog";
import { EditProjectDialog } from "./edit-project-dialog";

interface ProjectActionsProps {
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
}

export function ProjectActions({ project }: ProjectActionsProps) {
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  return (
    <>
      <EntityActionsMenu onEdit={() => setEditOpen(true)} onDelete={() => setDeleteOpen(true)} />
      <EditProjectDialog project={project} open={editOpen} onOpenChange={setEditOpen} />
      <ConfirmDeleteDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="حذف پروژه"
        description={`آیا از حذف پروژه «${project.name}» مطمئن هستید؟ تمام وظایف آن نیز حذف می‌شوند.`}
        onConfirm={() => deleteProject(project.id)}
        redirectTo="/projects"
      />
    </>
  );
}
