"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  ChevronRight,
  FolderPlus,
  LogOut,
  Menu,
  Moon,
  Plus,
  Search,
  Settings,
  Sun,
  User as UserIcon,
  CheckSquare,
} from "lucide-react";
import { useFlowDeskStore } from "@/store/useFlowDeskStore";
import { useCurrentUser, useUnreadNotificationCount } from "@/hooks/use-current-user";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const ROUTE_LABELS: Record<string, string> = {
  dashboard: "Overview",
  tasks: "My Tasks",
  projects: "Projects",
  calendar: "Calendar",
  team: "Team",
  analytics: "Reports & Analytics",
  notifications: "Notifications",
  settings: "Settings",
};

interface TopNavbarProps {
  onOpenMobileMenu: () => void;
  onOpenCreateProject: () => void;
  onOpenCreateTask: () => void;
}

export function TopNavbar({
  onOpenMobileMenu,
  onOpenCreateProject,
  onOpenCreateTask,
}: TopNavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const user = useCurrentUser();
  const unreadCount = useUnreadNotificationCount();
  const globalSearch = useFlowDeskStore((s) => s.globalSearch);
  const setGlobalSearch = useFlowDeskStore((s) => s.setGlobalSearch);
  const projects = useFlowDeskStore((s) => s.projects);
  const theme = useFlowDeskStore((s) => s.theme);
  const setTheme = useFlowDeskStore((s) => s.setTheme);
  const signOutMock = useFlowDeskStore((s) => s.signOutMock);

  const segments = pathname.split("/").filter(Boolean);
  const breadcrumbs = segments.map((seg, idx) => {
    const href = "/" + segments.slice(0, idx + 1).join("/");
    let label = ROUTE_LABELS[seg] ?? seg;
    if (segments[0] === "projects" && idx === 1) {
      const match = projects.find((p) => p.id === seg);
      if (match) label = match.name;
    }
    return { href, label };
  });

  const handleGlobalSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (globalSearch.trim()) {
      router.push("/tasks");
    }
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-border bg-card/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-card/85 sm:px-6">
      {/* Left: mobile menu + breadcrumb */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border text-foreground hover:bg-muted lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1.5 text-sm min-w-0 truncate"
        >
          <span className="hidden sm:inline text-muted-foreground">FlowDesk</span>
          {breadcrumbs.map((crumb, idx) => (
            <span key={crumb.href} className="flex items-center gap-1.5 min-w-0">
              <ChevronRight className="hidden sm:inline h-3.5 w-3.5 shrink-0 text-muted-foreground" />
              {idx === breadcrumbs.length - 1 ? (
                <span className="truncate font-semibold text-foreground">
                  {crumb.label}
                </span>
              ) : (
                <Link
                  href={crumb.href}
                  className="truncate text-muted-foreground hover:text-foreground transition-colors"
                >
                  {crumb.label}
                </Link>
              )}
            </span>
          ))}
        </nav>
      </div>

      {/* Right: search + actions */}
      <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
        <form onSubmit={handleGlobalSearchSubmit} className="hidden md:block relative w-56 lg:w-64">
          <Search
            className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={globalSearch}
            onChange={(e) => setGlobalSearch(e.target.value)}
            placeholder="Search tasks & projects..."
            aria-label="Global search"
            className="h-9 bg-muted/50 pl-8 text-sm border-transparent focus-visible:bg-background focus-visible:border-input"
          />
        </form>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button size="sm" className="gap-1.5">
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Create new</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuLabel>Quick create</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={onOpenCreateProject}>
              <FolderPlus className="h-4 w-4 text-primary" />
              New project
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onOpenCreateTask}>
              <CheckSquare className="h-4 w-4 text-primary" />
              New task
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="hidden sm:inline-flex h-9 w-9"
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          aria-label="Toggle color theme"
          title="Toggle color theme"
        >
          {theme === "dark" ? (
            <Sun className="h-4 w-4" />
          ) : (
            <Moon className="h-4 w-4" />
          )}
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="relative h-9 w-9"
          asChild
        >
          <Link href="/notifications" aria-label="Notifications">
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute right-1.5 top-1.5 flex h-2 w-2 rounded-full bg-primary ring-2 ring-card" />
            )}
          </Link>
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="flex items-center gap-2 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              aria-label="User profile menu"
            >
              <UserAvatar user={user} size="sm" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel className="font-normal">
              <div className="flex flex-col space-y-0.5">
                <p className="text-sm font-medium text-foreground">{user.name}</p>
                <p className="text-xs text-muted-foreground truncate">{user.email}</p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href="/settings">
                <UserIcon className="h-4 w-4" />
                Profile & Account
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/settings">
                <Settings className="h-4 w-4" />
                Settings
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => {
                signOutMock();
                router.push("/login");
              }}
              className="text-destructive focus:text-destructive"
            >
              <LogOut className="h-4 w-4" />
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
