"use client";

import { useDroppable } from "@dnd-kit/core";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TaskCard } from "@/components/tasks/TaskCard";
import { cn } from "@/lib/utils";
import type { Project, Task, TaskStatus, User } from "@/types";

const COLUMN_DOT: Record<TaskStatus, string> = {
  "To Do": "bg-slate-400",
  "In Progress": "bg-blue-500",
  "In Review": "bg-indigo-500",
  Completed: "bg-emerald-500",
};

interface KanbanColumnProps {
  status: TaskStatus;
  tasks: Task[];
  users: User[];
  projects?: Project[];
  onAddTask: (status: TaskStatus) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (task: Task) => void;
  onMoveStatus: (taskId: string, status: TaskStatus) => void;
}

export function KanbanColumn({
  status,
  tasks,
  users,
  projects,
  onAddTask,
  onEditTask,
  onDeleteTask,
  onMoveStatus,
}: KanbanColumnProps) {
  const { isOver, setNodeRef } = useDroppable({ id: status });

  return (
    <div
      ref={setNodeRef}
      className={cn(
        "flex min-h-[380px] flex-col rounded-xl border bg-muted/40 p-3 transition-colors",
        isOver ? "border-primary bg-primary/[0.04]" : "border-border"
      )}
    >
      <div className="mb-3 flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <span className={cn("h-2 w-2 rounded-full", COLUMN_DOT[status])} />
          <h3 className="text-sm font-semibold text-foreground">{status}</h3>
          <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-background px-1.5 text-xs font-medium text-muted-foreground border border-border">
            {tasks.length}
          </span>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-7 w-7 text-muted-foreground hover:text-foreground"
          onClick={() => onAddTask(status)}
          aria-label={`Add task to ${status}`}
        >
          <Plus className="h-4 w-4" />
        </Button>
      </div>

      <div className="flex flex-1 flex-col gap-2.5">
        {tasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            assignee={users.find((u) => u.id === task.assigneeId)}
            projectName={projects?.find((p) => p.id === task.projectId)?.name}
            onEdit={onEditTask}
            onDelete={onDeleteTask}
            onMoveStatus={onMoveStatus}
          />
        ))}
        {tasks.length === 0 && (
          <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed border-border/80 px-3 py-8 text-center text-xs text-muted-foreground">
            Drop tasks here
          </div>
        )}
      </div>
    </div>
  );
}
