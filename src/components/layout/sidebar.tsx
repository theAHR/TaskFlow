"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useUIStore } from "@/store";
import {
  LayoutDashboard,
  FolderKanban,
  Building2,
  Users,
  CheckSquare,
  BarChart3,
  Settings,
  Bell,
  Menu,
  X,
  ChevronLeft,
  LogOut,
  Moon,
  Sun,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Logo } from "@/components/shared/logo";
import { useTheme } from "next-themes";
import { signOut, useSession } from "next-auth/react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ROLE_LABELS, NAV_COLORS } from "@/lib/constants";
import { UserRole } from "@prisma/client";

const navItems = [
  { href: "/dashboard", label: "داشبورد", icon: LayoutDashboard },
  { href: "/projects", label: "پروژه‌ها", icon: FolderKanban },
  { href: "/tasks", label: "وظایف", icon: CheckSquare },
  { href: "/departments", label: "دپارتمان‌ها", icon: Building2 },
  { href: "/teams", label: "تیم‌ها", icon: Users },
  { href: "/analytics", label: "تحلیل‌ها", icon: BarChart3 },
];

const adminItems = [
  { href: "/admin/users", label: "مدیریت کاربران", icon: Users },
  { href: "/admin/settings", label: "تنظیمات", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const { sidebarOpen, toggleSidebar } = useUIStore();
  const { data: session } = useSession();
  const isAdmin = session?.user?.role === UserRole.SUPER_ADMIN;

  return (
    <>
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 bg-black/40 lg:hidden" onClick={toggleSidebar} />
      )}
      <aside
        className={cn(
          "fixed top-0 start-0 z-50 h-full w-64 border-e border-border bg-sidebar elevation-2 transition-transform duration-200 lg:static lg:z-auto",
          sidebarOpen ? "translate-x-0" : "-translate-x-full rtl:translate-x-full rtl:-translate-x-0"
        )}
      >
        <div className="flex h-full flex-col">
          <div className="flex h-16 items-center justify-between border-b px-4">
            <Logo href="/dashboard" size="sm" />
            <Button variant="ghost" size="icon" className="lg:hidden" onClick={toggleSidebar}>
              <X className="h-4 w-4" />
            </Button>
          </div>

          <nav className="flex-1 overflow-y-auto p-2 space-y-0.5">
            {navItems.map((item) => {
              const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
              const iconColor = NAV_COLORS[item.href] || "text-primary";
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm transition-colors",
                    isActive
                      ? "bg-primary/20 text-primary-foreground font-medium"
                      : "text-foreground/70 hover:bg-muted"
                  )}
                >
                  <item.icon className={cn("h-5 w-5", isActive ? "text-primary-foreground" : iconColor)} />
                  {item.label}
                </Link>
              );
            })}

            {isAdmin && (
              <>
                <div className="px-3 pt-5 pb-1">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    مدیریت
                  </p>
                </div>
                {adminItems.map((item) => {
                  const isActive = pathname.startsWith(item.href);
                  const iconColor = NAV_COLORS[item.href] || "text-muted-foreground";
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                        "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm transition-colors",
                        isActive
                          ? "bg-primary/10 text-primary font-medium"
                          : "text-foreground/70 hover:bg-muted"
                      )}
                    >
                      <item.icon className={cn("h-5 w-5", isActive ? "text-primary" : iconColor)} />
                      {item.label}
                    </Link>
                  );
                })}
              </>
            )}
          </nav>
        </div>
      </aside>
    </>
  );
}

export function Header() {
  const { toggleSidebar } = useUIStore();
  const { theme, setTheme } = useTheme();
  const { data: session } = useSession();

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b bg-card px-4 md:px-6 elevation-1">
      <Button variant="ghost" size="icon" className="lg:hidden" onClick={toggleSidebar}>
        <Menu className="h-5 w-5" />
      </Button>

      <div className="flex-1" />

      <Button variant="ghost" size="icon" asChild>
        <Link href="/notifications">
          <Bell className="h-5 w-5" />
        </Link>
      </Button>

      <Button
        variant="ghost"
        size="icon"
        onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      >
        <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
        <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
      </Button>

      {session?.user && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="gap-2 px-2">
              <UserAvatar name={session.user.name} avatar={session.user.avatar} />
              <span className="hidden sm:inline text-sm">{session.user.name}</span>
              <ChevronLeft className="h-4 w-4 text-muted-foreground" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-56">
            <DropdownMenuLabel>
              <div className="flex flex-col">
                <span className="font-medium">{session.user.name}</span>
                <span className="text-xs font-normal text-muted-foreground">
                  {ROLE_LABELS[session.user.role]}
                </span>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => signOut({ callbackUrl: "/login" })}>
              <LogOut className="h-4 w-4" />
              خروج از حساب
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </header>
  );
}
