"use client";

import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import {
  Calendar,
  MessageSquare,
  MoreHorizontal,
  Pencil,
  Trash2,
  ArrowRightLeft,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { PriorityBadge } from "@/components/shared/StatusBadge";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { cn, formatShortDate, isOverdue } from "@/lib/utils";
import type { Task, TaskStatus, User } from "@/types";

const ALL_STATUSES: TaskStatus[] = ["To Do", "In Progress", "In Review", "Completed"];

interface TaskCardProps {
  task: Task;
  assignee?: User;
  projectName?: string;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  onMoveStatus: (taskId: string, status: TaskStatus) => void;
  draggable?: boolean;
}

export function TaskCard({
  task,
  assignee,
  projectName,
  onEdit,
  onDelete,
  onMoveStatus,
  draggable = true,
}: TaskCardProps) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: task.id,
    data: { task },
    disabled: !draggable,
  });

  const style = transform
    ? { transform: CSS.Translate.toString(transform) }
    : undefined;

  const overdue = task.status !== "Completed" && isOverdue(task.dueDate);

  return (
    <Card
      ref={setNodeRef}
      style={style}
      {...(draggable ? attributes : {})}
      {...(draggable ? listeners : {})}
      className={cn(
        "group relative p-3.5 space-y-2.5 transition-shadow touch-none",
        draggable && "cursor-grab active:cursor-grabbing",
        isDragging ? "z-50 opacity-75 shadow-lg ring-2 ring-primary/40" : "hover:shadow-card hover:border-primary/30"
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <PriorityBadge priority={task.priority} />
        <div
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => e.stopPropagation()}
        >
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-7 w-7 text-muted-foreground"
                aria-label={`Actions for ${task.title}`}
              >
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44">
              <DropdownMenuItem onClick={() => onEdit(task)}>
                <Pencil className="h-4 w-4" />
                Edit task
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuLabel className="text-[11px] font-medium text-muted-foreground">
                Move to
              </DropdownMenuLabel>
              {ALL_STATUSES.filter((s) => s !== task.status).map((st) => (
                <DropdownMenuItem
                  key={st}
                  onClick={() => onMoveStatus(task.id, st)}
                >
                  <ArrowRightLeft className="h-3.5 w-3.5" />
                  {st}
                </DropdownMenuItem>
              ))}
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => onDelete(task)}
                className="text-destructive focus:text-destructive"
              >
                <Trash2 className="h-4 w-4" />
                Delete task
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <div className="space-y-1">
        <h4 className="text-sm font-semibold leading-snug text-foreground">
          {task.title}
        </h4>
        {task.description && (
          <p className="line-clamp-2 text-xs text-muted-foreground">
            {task.description}
          </p>
        )}
      </div>

      {projectName && (
        <p className="text-[11px] font-medium text-primary truncate">{projectName}</p>
      )}

      <div className="flex items-center justify-between pt-1.5 border-t border-border/70">
        <div className="flex items-center gap-2.5 text-xs text-muted-foreground">
          <span
            className={cn(
              "inline-flex items-center gap-1",
              overdue && "font-medium text-destructive"
            )}
          >
            <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
            {formatShortDate(task.dueDate)}
          </span>
          <span className="inline-flex items-center gap-1">
            <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
            {task.comments.length}
          </span>
        </div>
        <UserAvatar user={assignee} size="xs" />
      </div>
    </Card>
  );
}
