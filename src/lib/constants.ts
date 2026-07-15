import { UserRole } from "@prisma/client";

export const ROLE_LABELS: Record<UserRole, string> = {
  SUPER_ADMIN: "مدیر ارشد",
  DEPARTMENT_MANAGER: "مدیر دپارتمان",
  TEAM_LEAD: "سرپرست تیم",
  DEVELOPER: "توسعه‌دهنده",
  VIEWER: "بازدیدکننده",
};

export const ROLE_BADGE_STYLES: Record<UserRole, string> = {
  SUPER_ADMIN: "bg-rose-100 text-rose-700 border-rose-200/80",
  DEPARTMENT_MANAGER: "bg-violet-100 text-violet-700 border-violet-200/80",
  TEAM_LEAD: "bg-sky-100 text-sky-700 border-sky-200/80",
  DEVELOPER: "bg-emerald-100 text-emerald-700 border-emerald-200/80",
  VIEWER: "bg-slate-100 text-slate-600 border-slate-200/80",
};

export const TASK_STATUS_LABELS: Record<string, string> = {
  BACKLOG: "بک‌لاگ",
  TODO: "انجام نشده",
  IN_PROGRESS: "در حال انجام",
  CODE_REVIEW: "بازبینی کد",
  TESTING: "تست",
  BLOCKED: "مسدود",
  DONE: "انجام شده",
  CANCELLED: "لغو شده",
};

export const TASK_TYPE_LABELS: Record<string, string> = {
  FEATURE: "ویژگی",
  BUG: "باگ",
  STORY: "داستان",
  TASK: "وظیفه",
  EPIC: "اپیک",
  RESEARCH: "تحقیق",
  IMPROVEMENT: "بهبود",
  HOTFIX: "رفع فوری",
  SPIKE: "اسپایک",
};

export const TASK_PRIORITY_LABELS: Record<string, string> = {
  CRITICAL: "بحرانی",
  HIGHEST: "بسیار بالا",
  HIGH: "بالا",
  MEDIUM: "متوسط",
  LOW: "پایین",
  LOWEST: "بسیار پایین",
};

export const PROJECT_STATUS_LABELS: Record<string, string> = {
  PLANNING: "برنامه‌ریزی",
  ACTIVE: "فعال",
  ON_HOLD: "متوقف",
  COMPLETED: "تکمیل شده",
  ARCHIVED: "بایگانی",
};

export const PROJECT_PRIORITY_LABELS: Record<string, string> = {
  CRITICAL: "بحرانی",
  HIGHEST: "بسیار بالا",
  HIGH: "بالا",
  MEDIUM: "متوسط",
  LOW: "پایین",
  LOWEST: "بسیار پایین",
};

export const SPRINT_STATUS_LABELS: Record<string, string> = {
  PLANNED: "برنامه‌ریزی شده",
  ACTIVE: "فعال",
  COMPLETED: "تکمیل شده",
};

export const TASK_STATUS_COLORS: Record<string, string> = {
  BACKLOG: "bg-slate-300",
  TODO: "bg-sky-300",
  IN_PROGRESS: "bg-amber-300",
  CODE_REVIEW: "bg-violet-300",
  TESTING: "bg-orange-300",
  BLOCKED: "bg-rose-300",
  DONE: "bg-emerald-300",
  CANCELLED: "bg-gray-300",
};

export const TASK_PRIORITY_COLORS: Record<string, string> = {
  CRITICAL: "text-rose-600",
  HIGHEST: "text-red-500",
  HIGH: "text-orange-500",
  MEDIUM: "text-amber-600",
  LOW: "text-sky-600",
  LOWEST: "text-slate-500",
};

export const KANBAN_COLUMNS = [
  "BACKLOG",
  "TODO",
  "IN_PROGRESS",
  "CODE_REVIEW",
  "TESTING",
  "BLOCKED",
  "DONE",
] as const;

export const KANBAN_COLUMN_STYLES: Record<string, { header: string; dot: string; count: string }> = {
  BACKLOG: { header: "bg-slate-100 text-slate-700", dot: "bg-slate-300", count: "bg-slate-200 text-slate-700" },
  TODO: { header: "bg-sky-100 text-sky-700", dot: "bg-sky-300", count: "bg-sky-200 text-sky-700" },
  IN_PROGRESS: { header: "bg-amber-100 text-amber-700", dot: "bg-amber-300", count: "bg-amber-200 text-amber-700" },
  CODE_REVIEW: { header: "bg-violet-100 text-violet-700", dot: "bg-violet-300", count: "bg-violet-200 text-violet-700" },
  TESTING: { header: "bg-orange-100 text-orange-700", dot: "bg-orange-300", count: "bg-orange-200 text-orange-700" },
  BLOCKED: { header: "bg-rose-100 text-rose-700", dot: "bg-rose-300", count: "bg-rose-200 text-rose-700" },
  DONE: { header: "bg-emerald-100 text-emerald-700", dot: "bg-emerald-300", count: "bg-emerald-200 text-emerald-700" },
};

export const STAT_CARD_VARIANTS = [
  { icon: "bg-sky-200 text-sky-700", light: "bg-sky-50 dark:bg-sky-950/40", text: "text-sky-600" },
  { icon: "bg-violet-200 text-violet-700", light: "bg-violet-50 dark:bg-violet-950/40", text: "text-violet-600" },
  { icon: "bg-emerald-200 text-emerald-700", light: "bg-emerald-50 dark:bg-emerald-950/40", text: "text-emerald-600" },
  { icon: "bg-amber-200 text-amber-700", light: "bg-amber-50 dark:bg-amber-950/40", text: "text-amber-600" },
  { icon: "bg-cyan-200 text-cyan-700", light: "bg-cyan-50 dark:bg-cyan-950/40", text: "text-cyan-600" },
  { icon: "bg-rose-200 text-rose-700", light: "bg-rose-50 dark:bg-rose-950/40", text: "text-rose-600" },
] as const;

export const NAV_COLORS: Record<string, string> = {
  "/dashboard": "text-sky-500",
  "/projects": "text-violet-500",
  "/tasks": "text-emerald-500",
  "/departments": "text-amber-500",
  "/teams": "text-cyan-500",
  "/analytics": "text-rose-500",
  "/admin/users": "text-pink-500",
  "/admin/settings": "text-slate-500",
};

export const PROJECT_CARD_COLORS = [
  "border-s-sky-300",
  "border-s-violet-300",
  "border-s-cyan-300",
  "border-s-emerald-300",
  "border-s-amber-300",
  "border-s-rose-300",
] as const;

export const PERMISSIONS = {
  MANAGE_USERS: [UserRole.SUPER_ADMIN],
  MANAGE_DEPARTMENTS: [UserRole.SUPER_ADMIN, UserRole.DEPARTMENT_MANAGER],
  MANAGE_TEAMS: [UserRole.SUPER_ADMIN, UserRole.DEPARTMENT_MANAGER, UserRole.TEAM_LEAD],
  MANAGE_PROJECTS: [UserRole.SUPER_ADMIN, UserRole.DEPARTMENT_MANAGER, UserRole.TEAM_LEAD],
  MANAGE_TASKS: [UserRole.SUPER_ADMIN, UserRole.DEPARTMENT_MANAGER, UserRole.TEAM_LEAD],
  MANAGE_SPRINTS: [UserRole.SUPER_ADMIN, UserRole.DEPARTMENT_MANAGER, UserRole.TEAM_LEAD],
  VIEW_ANALYTICS: [UserRole.SUPER_ADMIN, UserRole.DEPARTMENT_MANAGER, UserRole.TEAM_LEAD],
  UPDATE_OWN_TASKS: [UserRole.SUPER_ADMIN, UserRole.DEPARTMENT_MANAGER, UserRole.TEAM_LEAD, UserRole.DEVELOPER],
} as const;

export function hasPermission(role: UserRole, permission: keyof typeof PERMISSIONS): boolean {
  return (PERMISSIONS[permission] as readonly UserRole[]).includes(role);
}
