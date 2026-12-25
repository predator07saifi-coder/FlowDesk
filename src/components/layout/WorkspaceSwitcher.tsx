"use client";

import { Check, ChevronsUpDown, Layers } from "lucide-react";
import { useFlowDeskStore } from "@/store/useFlowDeskStore";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

interface WorkspaceSwitcherProps {
  collapsed?: boolean;
}

export function WorkspaceSwitcher({ collapsed = false }: WorkspaceSwitcherProps) {
  const workspaces = useFlowDeskStore((s) => s.workspaces);
  const activeWorkspaceId = useFlowDeskStore((s) => s.activeWorkspaceId);
  const setActiveWorkspace = useFlowDeskStore((s) => s.setActiveWorkspace);

  const active = workspaces.find((w) => w.id === activeWorkspaceId) ?? workspaces[0];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className={cn(
            "flex w-full items-center gap-2.5 rounded-lg border border-sidebar-border bg-background/80 px-2.5 py-2 text-left text-sm transition-colors hover:bg-muted",
            collapsed && "justify-center px-0"
          )}
          aria-label="Switch workspace"
        >
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
            <Layers className="h-4 w-4" aria-hidden="true" />
          </span>
          {!collapsed && (
            <>
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-foreground leading-tight">
                  {active.name}
                </p>
                <p className="truncate text-[11px] text-muted-foreground">
                  {active.plan} Plan · {active.memberCount} members
                </p>
              </div>
              <ChevronsUpDown className="h-4 w-4 shrink-0 text-muted-foreground" />
            </>
          )}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-60">
        <DropdownMenuLabel>Workspaces</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {workspaces.map((ws) => (
          <DropdownMenuItem
            key={ws.id}
            onClick={() => setActiveWorkspace(ws.id)}
            className="flex items-center justify-between gap-2"
          >
            <div className="min-w-0">
              <p className="truncate font-medium">{ws.name}</p>
              <p className="truncate text-xs text-muted-foreground">
                {ws.plan} · {ws.memberCount} members
              </p>
            </div>
            {ws.id === activeWorkspaceId && (
              <Check className="h-4 w-4 shrink-0 text-primary" />
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
