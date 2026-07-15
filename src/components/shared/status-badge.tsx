import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
  TASK_STATUS_LABELS,
  TASK_STATUS_COLORS,
  TASK_PRIORITY_LABELS,
  TASK_TYPE_LABELS,
  PROJECT_STATUS_LABELS,
  SPRINT_STATUS_LABELS,
} from "@/lib/constants";

const STATUS_STYLES: Record<string, string> = {
  BACKLOG: "bg-slate-100 text-slate-600 border-slate-200/80 dark:bg-slate-800/60 dark:text-slate-300 dark:border-slate-700",
  TODO: "bg-sky-100 text-sky-700 border-sky-200/80 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-800",
  IN_PROGRESS: "bg-amber-100 text-amber-700 border-amber-200/80 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800",
  CODE_REVIEW: "bg-violet-100 text-violet-700 border-violet-200/80 dark:bg-violet-950/50 dark:text-violet-300 dark:border-violet-800",
  TESTING: "bg-orange-100 text-orange-700 border-orange-200/80 dark:bg-orange-950/50 dark:text-orange-300 dark:border-orange-800",
  BLOCKED: "bg-rose-100 text-rose-700 border-rose-200/80 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800",
  DONE: "bg-emerald-100 text-emerald-700 border-emerald-200/80 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800",
  CANCELLED: "bg-gray-100 text-gray-600 border-gray-200/80 dark:bg-gray-800/60 dark:text-gray-400 dark:border-gray-700",
  PLANNING: "bg-cyan-100 text-cyan-700 border-cyan-200/80 dark:bg-cyan-950/50 dark:text-cyan-300 dark:border-cyan-800",
  ACTIVE: "bg-teal-100 text-teal-700 border-teal-200/80 dark:bg-teal-950/50 dark:text-teal-300 dark:border-teal-800",
  ON_HOLD: "bg-yellow-100 text-yellow-700 border-yellow-200/80 dark:bg-yellow-950/50 dark:text-yellow-300 dark:border-yellow-800",
  COMPLETED: "bg-indigo-100 text-indigo-700 border-indigo-200/80 dark:bg-indigo-950/50 dark:text-indigo-300 dark:border-indigo-800",
  ARCHIVED: "bg-stone-100 text-stone-600 border-stone-200/80 dark:bg-stone-800/60 dark:text-stone-400 dark:border-stone-700",
  PLANNED: "bg-purple-100 text-purple-700 border-purple-200/80 dark:bg-purple-950/50 dark:text-purple-300 dark:border-purple-800",
};

const PRIORITY_STYLES: Record<string, string> = {
  CRITICAL: "bg-rose-100 text-rose-700 border border-rose-200/80 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800",
  HIGHEST: "bg-red-100 text-red-700 border border-red-200/80 dark:bg-red-950/50 dark:text-red-300 dark:border-red-800",
  HIGH: "bg-orange-100 text-orange-700 border border-orange-200/80 dark:bg-orange-950/50 dark:text-orange-300 dark:border-orange-800",
  MEDIUM: "bg-amber-100 text-amber-700 border border-amber-200/80 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800",
  LOW: "bg-sky-100 text-sky-700 border border-sky-200/80 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-800",
  LOWEST: "bg-slate-100 text-slate-600 border border-slate-200/80 dark:bg-slate-800/60 dark:text-slate-400 dark:border-slate-700",
};

const TYPE_STYLES: Record<string, string> = {
  FEATURE: "bg-violet-100 text-violet-700 border-violet-200/60 dark:bg-violet-950/50 dark:text-violet-300",
  BUG: "bg-rose-100 text-rose-700 border-rose-200/60 dark:bg-rose-950/50 dark:text-rose-300",
  STORY: "bg-sky-100 text-sky-700 border-sky-200/60 dark:bg-sky-950/50 dark:text-sky-300",
  TASK: "bg-slate-100 text-slate-600 border-slate-200/60 dark:bg-slate-800/60 dark:text-slate-300",
  EPIC: "bg-purple-100 text-purple-700 border-purple-200/60 dark:bg-purple-950/50 dark:text-purple-300",
  RESEARCH: "bg-cyan-100 text-cyan-700 border-cyan-200/60 dark:bg-cyan-950/50 dark:text-cyan-300",
  IMPROVEMENT: "bg-emerald-100 text-emerald-700 border-emerald-200/60 dark:bg-emerald-950/50 dark:text-emerald-300",
  HOTFIX: "bg-orange-100 text-orange-700 border-orange-200/60 dark:bg-orange-950/50 dark:text-orange-300",
  SPIKE: "bg-pink-100 text-pink-700 border-pink-200/60 dark:bg-pink-950/50 dark:text-pink-300",
};

interface StatusBadgeProps {
  status: string;
  type?: "task" | "project" | "sprint";
  className?: string;
}

export function StatusBadge({ status, type = "task", className }: StatusBadgeProps) {
  const labels =
    type === "project"
      ? PROJECT_STATUS_LABELS
      : type === "sprint"
        ? SPRINT_STATUS_LABELS
        : TASK_STATUS_LABELS;

  const color = type === "task" ? TASK_STATUS_COLORS[status] : "bg-primary/60";

  return (
    <Badge
      variant="outline"
      className={cn(
        "gap-1.5 font-medium rounded-full",
        STATUS_STYLES[status] || "bg-muted text-muted-foreground",
        className
      )}
    >
      <span className={cn("h-2 w-2 rounded-full", color)} />
      {labels[status] || status}
    </Badge>
  );
}

interface PriorityBadgeProps {
  priority: string;
  className?: string;
}

export function PriorityBadge({ priority, className }: PriorityBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        PRIORITY_STYLES[priority] || "bg-muted text-muted-foreground",
        className
      )}
    >
      {TASK_PRIORITY_LABELS[priority] || priority}
    </span>
  );
}

interface TypeBadgeProps {
  type: string;
  className?: string;
}

export function TypeBadge({ type, className }: TypeBadgeProps) {
  return (
    <Badge
      variant="outline"
      className={cn("font-medium rounded-full border", TYPE_STYLES[type] || "bg-secondary text-secondary-foreground", className)}
    >
      {TASK_TYPE_LABELS[type] || type}
    </Badge>
  );
}
