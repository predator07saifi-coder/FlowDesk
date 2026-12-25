"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { format, addDays } from "date-fns";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useFlowDeskStore } from "@/store/useFlowDeskStore";
import { taskSchema, type TaskFormValues } from "@/lib/validations";
import type { Priority, Task, TaskStatus } from "@/types";

interface CreateTaskModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  task?: Task | null;
  defaultProjectId?: string;
  defaultStatus?: TaskStatus;
  defaultDueDate?: string;
}

const STATUSES: TaskStatus[] = ["To Do", "In Progress", "In Review", "Completed"];
const PRIORITIES: Priority[] = ["Low", "Medium", "High", "Urgent"];

export function CreateTaskModal({
  open,
  onOpenChange,
  task,
  defaultProjectId,
  defaultStatus = "To Do",
  defaultDueDate,
}: CreateTaskModalProps) {
  const projects = useFlowDeskStore((s) => s.projects);
  const users = useFlowDeskStore((s) => s.users);
  const createTask = useFlowDeskStore((s) => s.createTask);
  const updateTask = useFlowDeskStore((s) => s.updateTask);
  const isEditing = Boolean(task);

  const fallbackDue = defaultDueDate ?? format(addDays(new Date(), 5), "yyyy-MM-dd");
  const fallbackProject = defaultProjectId ?? projects[0]?.id ?? "";
  const fallbackAssignee = users[0]?.id ?? "";

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<TaskFormValues>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: "",
      description: "",
      projectId: fallbackProject,
      assigneeId: fallbackAssignee,
      status: defaultStatus,
      priority: "Medium",
      dueDate: fallbackDue,
    },
  });

  useEffect(() => {
    if (!open) return;
    if (task) {
      reset({
        title: task.title,
        description: task.description,
        projectId: task.projectId,
        assigneeId: task.assigneeId,
        status: task.status,
        priority: task.priority,
        dueDate: task.dueDate,
      });
    } else {
      reset({
        title: "",
        description: "",
        projectId: fallbackProject,
        assigneeId: fallbackAssignee,
        status: defaultStatus,
        priority: "Medium",
        dueDate: fallbackDue,
      });
    }
  }, [open, task, reset, fallbackProject, fallbackAssignee, defaultStatus, fallbackDue]);

  const projectId = watch("projectId");
  const assigneeId = watch("assigneeId");
  const status = watch("status");
  const priority = watch("priority");

  const onSubmit = (values: TaskFormValues) => {
    if (task) {
      updateTask(task.id, {
        ...values,
        description: values.description ?? "",
      });
    } else {
      createTask({
        ...values,
        description: values.description ?? "",
      });
    }
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit task" : "Create new task"}</DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Update task details, assignee, status, or due date."
              : "Add a task to a project and assign it to a teammate."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="task-title">Task title</Label>
            <Input
              id="task-title"
              placeholder="e.g., Implement dark mode toggle"
              {...register("title")}
            />
            {errors.title && (
              <p className="text-xs text-destructive">{errors.title.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="task-description">Description</Label>
            <Textarea
              id="task-description"
              placeholder="Add context, acceptance criteria, or links..."
              rows={3}
              {...register("description")}
            />
            {errors.description && (
              <p className="text-xs text-destructive">{errors.description.message}</p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Project</Label>
              <Select
                value={projectId}
                onValueChange={(val) =>
                  setValue("projectId", val, { shouldValidate: true })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select project" />
                </SelectTrigger>
                <SelectContent>
                  {projects.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.projectId && (
                <p className="text-xs text-destructive">{errors.projectId.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label>Assignee</Label>
              <Select
                value={assigneeId}
                onValueChange={(val) =>
                  setValue("assigneeId", val, { shouldValidate: true })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Assign teammate" />
                </SelectTrigger>
                <SelectContent>
                  {users.map((u) => (
                    <SelectItem key={u.id} value={u.id}>
                      {u.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.assigneeId && (
                <p className="text-xs text-destructive">{errors.assigneeId.message}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label>Status</Label>
              <Select
                value={status}
                onValueChange={(val) =>
                  setValue("status", val as TaskStatus, { shouldValidate: true })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STATUSES.map((st) => (
                    <SelectItem key={st} value={st}>
                      {st}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label>Priority</Label>
              <Select
                value={priority}
                onValueChange={(val) =>
                  setValue("priority", val as Priority, { shouldValidate: true })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PRIORITIES.map((pr) => (
                    <SelectItem key={pr} value={pr}>
                      {pr}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="task-due">Due date</Label>
              <Input id="task-due" type="date" {...register("dueDate")} />
              {errors.dueDate && (
                <p className="text-xs text-destructive">{errors.dueDate.message}</p>
              )}
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isEditing ? "Save changes" : "Create task"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
