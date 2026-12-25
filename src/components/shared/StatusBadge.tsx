"use client";

import { Badge } from "@/components/ui/badge";
import type { Priority, ProjectStatus, TaskStatus } from "@/types";
import { AlertCircle, ArrowDown, ArrowRight, ArrowUp, CircleDot } from "lucide-react";

type AnyStatus = ProjectStatus | TaskStatus;

const STATUS_STYLE: Record<AnyStatus, { variant: "neutral" | "info" | "warning" | "success" | "default"; dot: string }> = {
  Planning: { variant: "neutral", dot: "bg-slate-400" },
  "To Do": { variant: "neutral", dot: "bg-slate-400" },
  "In Progress": { variant: "info", dot: "bg-blue-500" },
  "In Review": { variant: "default", dot: "bg-indigo-500" },
  "On Hold": { variant: "warning", dot: "bg-amber-500" },
  Completed: { variant: "success", dot: "bg-emerald-500" },
};

export function StatusBadge({ status }: { status: AnyStatus }) {
  const style = STATUS_STYLE[status];
  return (
    <Badge variant={style.variant}>
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} aria-hidden="true" />
      {status}
    </Badge>
  );
}

const PRIORITY_STYLE: Record<
  Priority,
  { variant: "neutral" | "info" | "warning" | "destructive"; icon: typeof ArrowRight }
> = {
  Low: { variant: "neutral", icon: ArrowDown },
  Medium: { variant: "info", icon: ArrowRight },
  High: { variant: "warning", icon: ArrowUp },
  Urgent: { variant: "destructive", icon: AlertCircle },
};

export function PriorityBadge({ priority }: { priority: Priority }) {
  const { variant, icon: Icon } = PRIORITY_STYLE[priority];
  return (
    <Badge variant={variant}>
      <Icon className="h-3 w-3" aria-hidden="true" />
      {priority}
    </Badge>
  );
}

export function RoleBadge({ role }: { role: "Owner" | "Admin" | "Member" }) {
  const variant =
    role === "Owner" ? "default" : role === "Admin" ? "info" : "neutral";
  return (
    <Badge variant={variant}>
      <CircleDot className="h-2.5 w-2.5" aria-hidden="true" />
      {role}
    </Badge>
  );
}
