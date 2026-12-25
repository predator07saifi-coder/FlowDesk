"use client";

import { CheckCircle2, Circle, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PriorityBadge, StatusBadge } from "@/components/shared/StatusBadge";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { cn, formatShortDate, isOverdue } from "@/lib/utils";
import type { Project, Task, TaskStatus, User } from "@/types";

interface TaskTableProps {
  tasks: Task[];
  projects: Project[];
  users: User[];
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  onToggleComplete: (task: Task) => void;
  onChangeStatus?: (taskId: string, status: TaskStatus) => void;
}

export function TaskTable({
  tasks,
  projects,
  users,
  onEdit,
  onDelete,
  onToggleComplete,
}: TaskTableProps) {
  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-card">
      <table className="w-full min-w-[720px] text-left text-sm">
        <thead className="border-b border-border bg-muted/40 text-xs font-medium uppercase tracking-wider text-muted-foreground">
          <tr>
            <th className="py-3 pl-4 pr-2 w-10">
              <span className="sr-only">Complete</span>
            </th>
            <th className="px-3 py-3">Task name</th>
            <th className="px-3 py-3">Project</th>
            <th className="px-3 py-3">Assignee</th>
            <th className="px-3 py-3">Priority</th>
            <th className="px-3 py-3">Status</th>
            <th className="px-3 py-3">Due date</th>
            <th className="py-3 pl-2 pr-4 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {tasks.map((task) => {
            const project = projects.find((p) => p.id === task.projectId);
            const assignee = users.find((u) => u.id === task.assigneeId);
            const done = task.status === "Completed";
            const overdue = !done && isOverdue(task.dueDate);

            return (
              <tr
                key={task.id}
                className="transition-colors hover:bg-muted/30"
              >
                <td className="py-3 pl-4 pr-2">
                  <button
                    type="button"
                    onClick={() => onToggleComplete(task)}
                    className="text-muted-foreground hover:text-primary transition-colors"
                    aria-label={done ? `Mark ${task.title} incomplete` : `Mark ${task.title} completed`}
                  >
                    {done ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                    ) : (
                      <Circle className="h-4 w-4" />
                    )}
                  </button>
                </td>
                <td className="px-3 py-3">
                  <p
                    className={cn(
                      "font-medium text-foreground",
                      done && "line-through text-muted-foreground"
                    )}
                  >
                    {task.title}
                  </p>
                </td>
                <td className="px-3 py-3 text-muted-foreground">
                  {project ? (
                    <span className="inline-flex items-center gap-1.5">
                      <span
                        className="h-2 w-2 rounded-full shrink-0"
                        style={{ backgroundColor: project.color }}
                      />
                      <span className="truncate max-w-[150px]">{project.name}</span>
                    </span>
                  ) : (
                    "—"
                  )}
                </td>
                <td className="px-3 py-3">
                  <div className="flex items-center gap-2">
                    <UserAvatar user={assignee} size="xs" />
                    <span className="truncate max-w-[120px] text-foreground">
                      {assignee?.name ?? "Unassigned"}
                    </span>
                  </div>
                </td>
                <td className="px-3 py-3">
                  <PriorityBadge priority={task.priority} />
                </td>
                <td className="px-3 py-3">
                  <StatusBadge status={task.status} />
                </td>
                <td
                  className={cn(
                    "px-3 py-3 tabular-nums whitespace-nowrap",
                    overdue ? "font-medium text-destructive" : "text-muted-foreground"
                  )}
                >
                  {formatShortDate(task.dueDate)}
                </td>
                <td className="py-3 pl-2 pr-4 text-right whitespace-nowrap">
                  <div className="inline-flex items-center gap-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => onEdit(task)}
                      aria-label={`Edit ${task.title}`}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-muted-foreground hover:text-destructive"
                      onClick={() => onDelete(task)}
                      aria-label={`Delete ${task.title}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
