import { create } from "zustand";
import { TaskStatus } from "@prisma/client";

interface UIState {
  sidebarOpen: boolean;
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
}

export const useUIStore = create<UIState>((set) => ({
  sidebarOpen: true,
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
}));

interface KanbanFilterState {
  search: string;
  assigneeId: string | null;
  priority: string | null;
  type: string | null;
  setSearch: (search: string) => void;
  setAssigneeId: (id: string | null) => void;
  setPriority: (priority: string | null) => void;
  setType: (type: string | null) => void;
  reset: () => void;
}

export const useKanbanFilterStore = create<KanbanFilterState>((set) => ({
  search: "",
  assigneeId: null,
  priority: null,
  type: null,
  setSearch: (search) => set({ search }),
  setAssigneeId: (assigneeId) => set({ assigneeId }),
  setPriority: (priority) => set({ priority }),
  setType: (type) => set({ type }),
  reset: () => set({ search: "", assigneeId: null, priority: null, type: null }),
}));

interface NotificationState {
  unreadCount: number;
  setUnreadCount: (count: number) => void;
}

export const useNotificationStore = create<NotificationState>((set) => ({
  unreadCount: 0,
  setUnreadCount: (unreadCount) => set({ unreadCount }),
}));

interface TaskDragState {
  activeTaskId: string | null;
  overColumn: TaskStatus | null;
  setActiveTaskId: (id: string | null) => void;
  setOverColumn: (column: TaskStatus | null) => void;
}

export const useTaskDragStore = create<TaskDragState>((set) => ({
  activeTaskId: null,
  overColumn: null,
  setActiveTaskId: (activeTaskId) => set({ activeTaskId }),
  setOverColumn: (overColumn) => set({ overColumn }),
}));
