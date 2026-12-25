"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  Bell,
  Calendar,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  FolderKanban,
  LayoutDashboard,
  Settings,
  Users,
  X,
  Workflow,
} from "lucide-react";
import { useFlowDeskStore } from "@/store/useFlowDeskStore";
import { useCurrentUser, useUnreadNotificationCount } from "@/hooks/use-current-user";
import { WorkspaceSwitcher } from "@/components/layout/WorkspaceSwitcher";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/tasks", label: "My Tasks", icon: CheckSquare },
  { href: "/projects", label: "Projects", icon: FolderKanban },
  { href: "/calendar", label: "Calendar", icon: Calendar },
  { href: "/team", label: "Team", icon: Users },
  { href: "/analytics", label: "Reports & Analytics", icon: BarChart3 },
  { href: "/notifications", label: "Notifications", icon: Bell, showBadge: true },
  { href: "/settings", label: "Settings", icon: Settings },
];

interface AppSidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function AppSidebar({ mobileOpen, onCloseMobile }: AppSidebarProps) {
  const pathname = usePathname();
  const collapsed = useFlowDeskStore((s) => s.sidebarCollapsed);
  const toggleSidebar = useFlowDeskStore((s) => s.toggleSidebar);
  const user = useCurrentUser();
  const unreadCount = useUnreadNotificationCount();

  const renderContent = (isMobile: boolean) => {
    const isCollapsed = isMobile ? false : collapsed;
    return (
      <div className="flex h-full flex-col bg-sidebar border-r border-sidebar-border">
        {/* Brand header */}
        <div
          className={cn(
            "flex h-16 shrink-0 items-center border-b border-sidebar-border px-4",
            isCollapsed ? "justify-center px-2" : "justify-between"
          )}
        >
          <Link
            href="/dashboard"
            className="flex items-center gap-2.5 font-semibold text-foreground"
            onClick={isMobile ? onCloseMobile : undefined}
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-subtle">
              <Workflow className="h-4.5 w-4.5 h-4 w-4" aria-hidden="true" />
            </span>
            {!isCollapsed && (
              <span className="text-base tracking-tight">FlowDesk</span>
            )}
          </Link>

          {isMobile ? (
            <button
              type="button"
              onClick={onCloseMobile}
              className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
              aria-label="Close navigation menu"
            >
              <X className="h-5 w-5" />
            </button>
          ) : (
            !isCollapsed && (
              <button
                type="button"
                onClick={toggleSidebar}
                className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                aria-label="Collapse sidebar"
                title="Collapse sidebar"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
            )
          )}
        </div>

        {/* Workspace Switcher */}
        <div className={cn("p-3", isCollapsed && "px-2")}>
          <WorkspaceSwitcher collapsed={isCollapsed} />
        </div>

        {/* Navigation links */}
        <nav className="flex-1 overflow-y-auto px-3 py-1 space-y-1" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/dashboard"
                ? pathname === "/dashboard"
                : pathname === item.href || pathname.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={isMobile ? onCloseMobile : undefined}
                title={isCollapsed ? item.label : undefined}
                className={cn(
                  "group relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-sidebar-accent text-sidebar-accent-foreground"
                    : "text-sidebar-foreground/75 hover:bg-muted hover:text-foreground",
                  isCollapsed && "justify-center px-0"
                )}
              >
                <Icon
                  className={cn(
                    "h-4 w-4 shrink-0",
                    isActive
                      ? "text-primary"
                      : "text-muted-foreground group-hover:text-foreground"
                  )}
                  aria-hidden="true"
                />
                {!isCollapsed && <span className="truncate flex-1">{item.label}</span>}
                {item.showBadge && unreadCount > 0 && (
                  <span
                    className={cn(
                      "inline-flex items-center justify-center rounded-full bg-primary text-[10px] font-semibold text-primary-foreground",
                      isCollapsed
                        ? "absolute right-1.5 top-1.5 h-2 w-2 p-0"
                        : "h-5 min-w-[20px] px-1.5"
                    )}
                  >
                    {isCollapsed ? "" : unreadCount}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Expand button when collapsed */}
        {!isMobile && isCollapsed && (
          <div className="px-2 pb-2 flex justify-center">
            <button
              type="button"
              onClick={toggleSidebar}
              className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
              aria-label="Expand sidebar"
              title="Expand sidebar"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* User profile section */}
        <div className="border-t border-sidebar-border p-3">
          <Link
            href="/settings"
            onClick={isMobile ? onCloseMobile : undefined}
            className={cn(
              "flex items-center gap-2.5 rounded-lg p-1.5 transition-colors hover:bg-muted",
              isCollapsed && "justify-center"
            )}
          >
            <UserAvatar user={user} size="sm" />
            {!isCollapsed && (
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-foreground leading-tight">
                  {user.name}
                </p>
                <p className="truncate text-xs text-muted-foreground">{user.jobTitle}</p>
              </div>
            )}
          </Link>
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className={cn(
          "hidden lg:block shrink-0 transition-all duration-200 h-screen sticky top-0",
          collapsed ? "w-[72px]" : "w-[252px]"
        )}
      >
        {renderContent(false)}
      </aside>

      {/* Mobile drawer overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/40 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-[272px] max-w-[85vw] shadow-xl">
            {renderContent(true)}
          </aside>
        </div>
      )}
    </>
  );
}
