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
import { Checkbox } from "@/components/ui/checkbox";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { useFlowDeskStore } from "@/store/useFlowDeskStore";
import { projectSchema, type ProjectFormValues } from "@/lib/validations";
import type { Priority, Project, ProjectStatus } from "@/types";

interface CreateProjectModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  project?: Project | null;
}

const STATUSES: ProjectStatus[] = ["Planning", "In Progress", "On Hold", "Completed"];
const PRIORITIES: Priority[] = ["Low", "Medium", "High", "Urgent"];

export function CreateProjectModal({
  open,
  onOpenChange,
  project,
}: CreateProjectModalProps) {
  const users = useFlowDeskStore((s) => s.users);
  const createProject = useFlowDeskStore((s) => s.createProject);
  const updateProject = useFlowDeskStore((s) => s.updateProject);
  const isEditing = Boolean(project);

  const defaultStart = format(new Date(), "yyyy-MM-dd");
  const defaultDue = format(addDays(new Date(), 30), "yyyy-MM-dd");

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ProjectFormValues>({
    resolver: zodResolver(projectSchema),
    defaultValues: {
      name: "",
      description: "",
      status: "Planning",
      priority: "Medium",
      startDate: defaultStart,
      dueDate: defaultDue,
      memberIds: users[0] ? [users[0].id] : [],
    },
  });

  useEffect(() => {
    if (!open) return;
    if (project) {
      reset({
        name: project.name,
        description: project.description,
        status: project.status,
        priority: project.priority,
        startDate: project.startDate,
        dueDate: project.dueDate,
        memberIds: project.memberIds,
      });
    } else {
      reset({
        name: "",
        description: "",
        status: "Planning",
        priority: "Medium",
        startDate: defaultStart,
        dueDate: defaultDue,
        memberIds: users[0] ? [users[0].id] : [],
      });
    }
  }, [open, project, reset, users, defaultStart, defaultDue]);

  const selectedMembers = watch("memberIds") ?? [];
  const selectedStatus = watch("status");
  const selectedPriority = watch("priority");

  const toggleMember = (userId: string) => {
    const exists = selectedMembers.includes(userId);
    const next = exists
      ? selectedMembers.filter((id) => id !== userId)
      : [...selectedMembers, userId];
    setValue("memberIds", next, { shouldValidate: true });
  };

  const onSubmit = (values: ProjectFormValues) => {
    if (project) {
      updateProject(project.id, values);
    } else {
      createProject(values);
    }
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit project" : "Create new project"}</DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Update project details, timeline, and assigned team members."
              : "Set up a new project workspace for your team to track tasks and milestones."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="project-name">Project name</Label>
            <Input
              id="project-name"
              placeholder="e.g., FlowDesk Mobile App"
              {...register("name")}
            />
            {errors.name && (
              <p className="text-xs text-destructive">{errors.name.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="project-description">Description</Label>
            <Textarea
              id="project-description"
              placeholder="Describe the goals, scope, and key deliverables..."
              rows={3}
              {...register("description")}
            />
            {errors.description && (
              <p className="text-xs text-destructive">{errors.description.message}</p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Status</Label>
              <Select
                value={selectedStatus}
                onValueChange={(val) =>
                  setValue("status", val as ProjectStatus, { shouldValidate: true })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select status" />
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
                value={selectedPriority}
                onValueChange={(val) =>
                  setValue("priority", val as Priority, { shouldValidate: true })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select priority" />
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
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="project-start">Start date</Label>
              <Input id="project-start" type="date" {...register("startDate")} />
              {errors.startDate && (
                <p className="text-xs text-destructive">{errors.startDate.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="project-due">Deadline</Label>
              <Input id="project-due" type="date" {...register("dueDate")} />
              {errors.dueDate && (
                <p className="text-xs text-destructive">{errors.dueDate.message}</p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label>Assigned team members</Label>
            <div className="grid grid-cols-1 gap-2 rounded-lg border border-border p-3 sm:grid-cols-2 max-h-40 overflow-y-auto">
              {users.map((u) => {
                const checked = selectedMembers.includes(u.id);
                return (
                  <label
                    key={u.id}
                    className="flex items-center gap-2.5 rounded-md px-1.5 py-1 hover:bg-muted/60 cursor-pointer"
                  >
                    <Checkbox
                      checked={checked}
                      onCheckedChange={() => toggleMember(u.id)}
                    />
                    <UserAvatar user={u} size="xs" />
                    <span className="truncate text-sm text-foreground">{u.name}</span>
                  </label>
                );
              })}
            </div>
            {errors.memberIds && (
              <p className="text-xs text-destructive">{errors.memberIds.message}</p>
            )}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isEditing ? "Save changes" : "Create project"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
