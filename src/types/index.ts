import { UserRole, TaskStatus, TaskType, TaskPriority, ProjectStatus, ProjectPriority, SprintStatus } from "@prisma/client";

export type {
  User,
  Department,
  Team,
  Project,
  Sprint,
  Task,
  Epic,
  Label,
  Comment,
  Attachment,
  Notification,
  ActivityLog,
  TimeLog,
  Checklist,
  ChecklistItem,
  Milestone,
} from "@prisma/client";

export { UserRole, TaskStatus, TaskType, TaskPriority, ProjectStatus, ProjectPriority, SprintStatus };

export interface DashboardStats {
  totalProjects: number;
  activeUsers: number;
  completedTasks: number;
  delayedTasks: number;
  totalTasks: number;
  activeSprints: number;
}

export interface ProjectWithRelations {
  id: string;
  name: string;
  key: string;
  description: string | null;
  status: ProjectStatus;
  priority: ProjectPriority;
  startDate: Date | null;
  endDate: Date | null;
  department: { id: string; name: string };
  owner: { id: string; name: string; avatar: string | null };
  _count: { tasks: number; sprints: number };
}

export interface TaskWithRelations {
  id: string;
  title: string;
  description: string | null;
  type: TaskType;
  status: TaskStatus;
  priority: TaskPriority;
  storyPoints: number | null;
  dueDate: Date | null;
  order: number;
  assignee: { id: string; name: string; avatar: string | null } | null;
  reporter: { id: string; name: string };
  project: { id: string; name: string; key: string };
  sprint: { id: string; name: string } | null;
  labels: { label: { id: string; name: string; color: string } }[];
  _count: { comments: number; subTasks: number };
}

export interface ActionResult<T = void> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface KanbanColumn {
  id: TaskStatus;
  title: string;
  tasks: TaskWithRelations[];
}

export interface BurndownDataPoint {
  date: string;
  remaining: number;
  ideal: number;
}

export interface VelocityDataPoint {
  sprint: string;
  completed: number;
  planned: number;
}
