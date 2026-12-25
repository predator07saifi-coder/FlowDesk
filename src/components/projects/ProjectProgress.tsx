"use client";

import Link from "next/link";
import { Progress } from "@/components/ui/progress";
import { StatusBadge } from "@/components/shared/StatusBadge";
import type { Project } from "@/types";

interface ProjectProgressProps {
  projects: Project[];
  limit?: number;
}

export function ProjectProgress({ projects, limit = 5 }: ProjectProgressProps) {
  const visible = projects.slice(0, limit);

  return (
    <div className="space-y-4">
      {visible.map((project) => (
        <div key={project.id} className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span
                className="h-2 w-2 shrink-0 rounded-full"
                style={{ backgroundColor: project.color }}
                aria-hidden="true"
              />
              <Link
                href={`/projects/${project.id}`}
                className="truncate text-sm font-medium text-foreground hover:text-primary transition-colors"
              >
                {project.name}
              </Link>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <StatusBadge status={project.status} />
              <span className="w-9 text-right text-xs font-semibold tabular-nums text-foreground">
                {project.progress}%
              </span>
            </div>
          </div>
          <Progress value={project.progress} />
        </div>
      ))}
    </div>
  );
}
