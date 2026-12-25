"use client";

import Link from "next/link";
import { Calendar, CheckSquare, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { AvatarGroup } from "@/components/shared/UserAvatar";
import { PriorityBadge, StatusBadge } from "@/components/shared/StatusBadge";
import { formatDate } from "@/lib/utils";
import type { Project, User } from "@/types";

interface ProjectCardProps {
  project: Project;
  members: User[];
  taskCount: number;
  onEdit: (project: Project) => void;
  onDelete: (project: Project) => void;
}

export function ProjectCard({
  project,
  members,
  taskCount,
  onEdit,
  onDelete,
}: ProjectCardProps) {
  return (
    <Card className="group flex flex-col transition-all hover:border-primary/30 hover:shadow-card">
      <CardContent className="flex flex-1 flex-col p-5 gap-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 space-y-1">
            <div className="flex items-center gap-2">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: project.color }}
                aria-hidden="true"
              />
              <Link
                href={`/projects/${project.id}`}
                className="truncate text-base font-semibold text-foreground hover:text-primary transition-colors"
              >
                {project.name}
              </Link>
            </div>
            <p className="line-clamp-2 text-sm text-muted-foreground">
              {project.description}
            </p>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-8 w-8 shrink-0 text-muted-foreground"
                aria-label={`Actions for ${project.name}`}
              >
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onEdit(project)}>
                <Pencil className="h-4 w-4" />
                Edit project
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => onDelete(project)}
                className="text-destructive focus:text-destructive"
              >
                <Trash2 className="h-4 w-4" />
                Delete project
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={project.status} />
          <PriorityBadge priority={project.priority} />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground">Progress</span>
            <span className="font-semibold text-foreground">{project.progress}%</span>
          </div>
          <Progress value={project.progress} />
        </div>

        <div className="mt-auto flex items-center justify-between border-t border-border pt-3 text-xs text-muted-foreground">
          <AvatarGroup users={members} max={3} size="xs" />
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1" title="Task count">
              <CheckSquare className="h-3.5 w-3.5" aria-hidden="true" />
              {taskCount}
            </span>
            <span className="inline-flex items-center gap-1" title="Deadline">
              <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
              {formatDate(project.dueDate, "MMM d")}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
