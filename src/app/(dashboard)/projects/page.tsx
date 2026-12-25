"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  FolderKanban,
  LayoutGrid,
  List,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { PageHeader } from "@/components/shared/PageHeader";
import { FilterDropdown, SearchInput } from "@/components/shared/SearchFilter";
import { EmptyState } from "@/components/shared/EmptyState";
import { ConfirmationDialog } from "@/components/shared/ConfirmationDialog";
import { PriorityBadge, StatusBadge } from "@/components/shared/StatusBadge";
import { AvatarGroup } from "@/components/shared/UserAvatar";
import { ProjectCard } from "@/components/projects/ProjectCard";
import { CreateProjectModal } from "@/components/projects/CreateProjectModal";
import { useFlowDeskStore } from "@/store/useFlowDeskStore";
import { formatDate } from "@/lib/utils";
import type { Project } from "@/types";

const STATUS_OPTIONS = [
  { value: "all", label: "All statuses" },
  { value: "Planning", label: "Planning" },
  { value: "In Progress", label: "In Progress" },
  { value: "On Hold", label: "On Hold" },
  { value: "Completed", label: "Completed" },
];

const SORT_OPTIONS = [
  { value: "recent", label: "Recently updated" },
  { value: "due", label: "Deadline" },
  { value: "progress", label: "Progress" },
  { value: "name", label: "Name (A-Z)" },
];

export default function ProjectsPage() {
  const projects = useFlowDeskStore((s) => s.projects);
  const tasks = useFlowDeskStore((s) => s.tasks);
  const users = useFlowDeskStore((s) => s.users);
  const deleteProject = useFlowDeskStore((s) => s.deleteProject);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState("recent");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [deletingProject, setDeletingProject] = useState<Project | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = projects.filter((p) => {
      if (statusFilter !== "all" && p.status !== statusFilter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === "name") return a.name.localeCompare(b.name);
      if (sortBy === "due") return a.dueDate.localeCompare(b.dueDate);
      if (sortBy === "progress") return b.progress - a.progress;
      return b.updatedAt.localeCompare(a.updatedAt);
    });
  }, [projects, search, statusFilter, sortBy]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Projects"
        description="Manage active initiatives, monitor progress, and coordinate your team."
        badge={<Badge variant="secondary">{projects.length} total</Badge>}
        actions={
          <Button
            onClick={() => {
              setEditingProject(null);
              setModalOpen(true);
            }}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Create Project
          </Button>
        }
      />

      {/* Filters & view toggle */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search projects..."
            className="w-full sm:w-64"
          />
          <FilterDropdown
            value={statusFilter}
            onChange={setStatusFilter}
            options={STATUS_OPTIONS}
            placeholder="Status"
            className="w-[155px]"
          />
          <FilterDropdown
            value={sortBy}
            onChange={setSortBy}
            options={SORT_OPTIONS}
            placeholder="Sort by"
            className="w-[165px]"
          />
        </div>

        <div className="inline-flex items-center rounded-lg border border-border bg-card p-1 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setViewMode("grid")}
            className={`inline-flex h-8 w-8 items-center justify-center rounded-md transition-colors ${
              viewMode === "grid"
                ? "bg-primary/10 text-primary"
                : "text-muted-foreground hover:text-foreground"
            }`}
            aria-label="Grid view"
          >
            <LayoutGrid className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setViewMode("list")}
            className={`inline-flex h-8 w-8 items-center justify-center rounded-md transition-colors ${
              viewMode === "list"
                ? "bg-primary/10 text-primary"
                : "text-muted-foreground hover:text-foreground"
            }`}
            aria-label="List view"
          >
            <List className="h-4 w-4" />
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="No projects found"
          description="Try adjusting your search or status filter, or create a new project."
          action={
            <Button
              onClick={() => {
                setEditingProject(null);
                setModalOpen(true);
              }}
            >
              <Plus className="h-4 w-4" />
              Create Project
            </Button>
          }
        />
      ) : viewMode === "grid" ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              members={users.filter((u) => project.memberIds.includes(u.id))}
              taskCount={tasks.filter((t) => t.projectId === project.id).length}
              onEdit={(p) => {
                setEditingProject(p);
                setModalOpen(true);
              }}
              onDelete={(p) => setDeletingProject(p)}
            />
          ))}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border bg-card">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-border bg-muted/40 text-xs font-medium uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Project</th>
                <th className="px-3 py-3">Status</th>
                <th className="px-3 py-3">Priority</th>
                <th className="px-3 py-3">Progress</th>
                <th className="px-3 py-3">Team</th>
                <th className="px-3 py-3">Deadline</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((project) => (
                <tr key={project.id} className="hover:bg-muted/30 transition-colors">
                  <td className="px-4 py-3">
                    <Link
                      href={`/projects/${project.id}`}
                      className="flex items-center gap-2 font-semibold text-foreground hover:text-primary"
                    >
                      <span
                        className="h-2.5 w-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: project.color }}
                      />
                      {project.name}
                    </Link>
                  </td>
                  <td className="px-3 py-3">
                    <StatusBadge status={project.status} />
                  </td>
                  <td className="px-3 py-3">
                    <PriorityBadge priority={project.priority} />
                  </td>
                  <td className="px-3 py-3 w-40">
                    <div className="flex items-center gap-2">
                      <Progress value={project.progress} className="flex-1" />
                      <span className="text-xs font-medium tabular-nums w-8 text-right">
                        {project.progress}%
                      </span>
                    </div>
                  </td>
                  <td className="px-3 py-3">
                    <AvatarGroup
                      users={users.filter((u) => project.memberIds.includes(u.id))}
                      max={3}
                      size="xs"
                    />
                  </td>
                  <td className="px-3 py-3 text-muted-foreground whitespace-nowrap">
                    {formatDate(project.dueDate, "MMM d, yyyy")}
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => {
                        setEditingProject(project);
                        setModalOpen(true);
                      }}
                      aria-label={`Edit ${project.name}`}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-muted-foreground hover:text-destructive"
                      onClick={() => setDeletingProject(project)}
                      aria-label={`Delete ${project.name}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <CreateProjectModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        project={editingProject}
      />

      <ConfirmationDialog
        open={Boolean(deletingProject)}
        onOpenChange={(open) => !open && setDeletingProject(null)}
        title="Delete project?"
        description={`This will permanently remove "${deletingProject?.name ?? ""}" and all of its associated tasks from your local workspace.`}
        confirmLabel="Delete project"
        onConfirm={() => {
          if (deletingProject) deleteProject(deletingProject.id);
        }}
      />
    </div>
  );
}
