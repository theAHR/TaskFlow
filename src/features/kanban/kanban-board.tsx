"use client";

import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  closestCorners,
  pointerWithin,
  useSensor,
  useSensors,
  useDroppable,
  type CollisionDetection,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { TaskStatus, TaskType, TaskPriority } from "@prisma/client";
import { KANBAN_COLUMNS, TASK_STATUS_LABELS, KANBAN_COLUMN_STYLES } from "@/lib/constants";
import { updateTaskStatus } from "@/actions/task.actions";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { UserAvatar } from "@/components/shared/user-avatar";
import { PriorityBadge, TypeBadge } from "@/components/shared/status-badge";
import { formatJalaliShort } from "@/lib/date";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { GripVertical } from "lucide-react";

interface KanbanTask {
  id: string;
  title: string;
  type: TaskType;
  status: TaskStatus;
  priority: TaskPriority;
  storyPoints: number | null;
  dueDate: Date | string | null;
  assignee: { id: string; name: string; avatar: string | null } | null;
}

interface KanbanBoardProps {
  tasks: KanbanTask[];
  projectId: string;
}

const collisionDetection: CollisionDetection = (args) => {
  const pointerCollisions = pointerWithin(args);
  if (pointerCollisions.length > 0) return pointerCollisions;
  return closestCorners(args);
};

function resolveTargetStatus(
  overId: string | number,
  items: KanbanTask[]
): TaskStatus | null {
  if (KANBAN_COLUMNS.includes(overId as (typeof KANBAN_COLUMNS)[number])) {
    return overId as TaskStatus;
  }
  const overTask = items.find((t) => t.id === overId);
  return overTask?.status ?? null;
}

function KanbanCard({ task }: { task: KanbanTask }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } =
    useSortable({
      id: task.id,
      data: { type: "task", status: task.status },
    });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn("mb-2 touch-none", isDragging && "opacity-40")}
    >
      <Card className="hover:elevation-2 transition-shadow border">
        <CardContent className="p-3 space-y-2">
          <div className="flex items-start gap-2">
            <button
              type="button"
              ref={setActivatorNodeRef}
              className="mt-0.5 shrink-0 cursor-grab touch-none rounded p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground active:cursor-grabbing"
              aria-label="جابجایی وظیفه"
              {...attributes}
              {...listeners}
            >
              <GripVertical className="h-4 w-4" />
            </button>
            <div className="min-w-0 flex-1 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <Link
                  href={`/tasks/${task.id}`}
                  className="text-sm font-medium hover:underline line-clamp-2"
                >
                  {task.title}
                </Link>
                <TypeBadge type={task.type} className="shrink-0 text-xs" />
              </div>

              <div className="flex items-center justify-between">
                <PriorityBadge priority={task.priority} />
                {task.storyPoints && (
                  <Badge variant="outline" className="text-xs">
                    {task.storyPoints} SP
                  </Badge>
                )}
              </div>

              <div className="flex items-center justify-between">
                {task.assignee ? (
                  <UserAvatar name={task.assignee.name} avatar={task.assignee.avatar} className="h-6 w-6" />
                ) : (
                  <span className="text-xs text-muted-foreground">بدون مسئول</span>
                )}
                {task.dueDate && (
                  <span className="text-xs text-muted-foreground">
                    {formatJalaliShort(new Date(task.dueDate))}
                  </span>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function KanbanColumn({
  status,
  tasks,
  isOver,
}: {
  status: TaskStatus;
  tasks: KanbanTask[];
  isOver: boolean;
}) {
  const columnTasks = tasks.filter((t) => t.status === status);
  const style = KANBAN_COLUMN_STYLES[status] || KANBAN_COLUMN_STYLES.BACKLOG;

  const { setNodeRef } = useDroppable({
    id: status,
    data: { type: "column", status },
  });

  return (
    <div className="flex-shrink-0 w-72 rounded-lg bg-muted/40 border p-3">
      <div
        className={cn(
          "flex items-center justify-between mb-3 rounded-md px-3 py-2 text-sm font-medium border",
          style.header
        )}
      >
        <h3 className="text-sm font-semibold">{TASK_STATUS_LABELS[status]}</h3>
        <Badge className={cn("border-0 text-xs font-semibold", style.count)}>
          {columnTasks.length}
        </Badge>
      </div>
      <SortableContext
        id={status}
        items={columnTasks.map((t) => t.id)}
        strategy={verticalListSortingStrategy}
      >
        <div
          ref={setNodeRef}
          className={cn(
            "space-y-2 min-h-[220px] rounded-md transition-colors p-1",
            isOver && "bg-primary/10 ring-2 ring-primary/20"
          )}
        >
          {columnTasks.map((task) => (
            <KanbanCard key={task.id} task={task} />
          ))}
        </div>
      </SortableContext>
    </div>
  );
}

export function KanbanBoard({ tasks, projectId: _projectId }: KanbanBoardProps) {
  const router = useRouter();
  const [items, setItems] = useState(tasks);
  const [activeTask, setActiveTask] = useState<KanbanTask | null>(null);
  const [overColumn, setOverColumn] = useState<TaskStatus | null>(null);

  useEffect(() => {
    setItems(tasks);
  }, [tasks]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 120, tolerance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragStart = (event: DragStartEvent) => {
    const task = items.find((t) => t.id === event.active.id);
    if (task) setActiveTask(task);
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { over } = event;
    if (!over) {
      setOverColumn(null);
      return;
    }
    const status = resolveTargetStatus(over.id, items);
    setOverColumn(status);
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    setActiveTask(null);
    setOverColumn(null);

    const { active, over } = event;
    if (!over) return;

    const taskId = active.id as string;
    const task = items.find((t) => t.id === taskId);
    if (!task) return;

    const newStatus = resolveTargetStatus(over.id, items);
    if (!newStatus || newStatus === task.status) return;

    const previousItems = items;
    setItems((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, status: newStatus } : t))
    );

    const result = await updateTaskStatus(taskId, newStatus);
    if (result.success) {
      router.refresh();
    } else {
      setItems(previousItems);
    }
  };

  const handleDragCancel = () => {
    setActiveTask(null);
    setOverColumn(null);
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={collisionDetection}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
      onDragCancel={handleDragCancel}
    >
      <div className="flex gap-4 overflow-x-auto pb-4">
        {KANBAN_COLUMNS.map((status) => (
          <KanbanColumn
            key={status}
            status={status}
            tasks={items}
            isOver={overColumn === status}
          />
        ))}
      </div>

      <DragOverlay dropAnimation={{ duration: 200, easing: "ease" }}>
        {activeTask && (
          <Card className="w-72 elevation-3 border-2 border-primary/30 cursor-grabbing rotate-1">
            <CardContent className="p-3">
              <p className="text-sm font-medium">{activeTask.title}</p>
            </CardContent>
          </Card>
        )}
      </DragOverlay>
    </DndContext>
  );
}
