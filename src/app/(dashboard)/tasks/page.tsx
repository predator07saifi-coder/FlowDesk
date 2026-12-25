"use client";

import { useMemo, useState } from "react";
import { CheckSquare, Columns3, Plus, Table2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PageHeader } from "@/components/shared/PageHeader";
import { FilterDropdown, SearchInput } from "@/components/shared/SearchFilter";
import { EmptyState } from "@/components/shared/EmptyState";
import { ConfirmationDialog } from "@/components/shared/ConfirmationDialog";
import { TaskTable } from "@/components/tasks/TaskTable";
import { KanbanBoard } from "@/components/tasks/KanbanBoard";
import { CreateTaskModal } from "@/components/tasks/CreateTaskModal";
import { useFlowDeskStore } from "@/store/useFlowDeskStore";
import { useCurrentUser } from "@/hooks/use-current-user";
import type { Priority, Task, TaskStatus } from "@/types";

const STATUS_OPTIONS = [
  { value: "all", label: "All statuses" },
  { value: "To Do", label: "To Do" },
  { value: "In Progress", label: "In Progress" },
  { value: "In Review", label: "In Review" },
  { value: "Completed", label: "Completed" },
];

const PRIORITY_OPTIONS = [
  { value: "all", label: "All priorities" },
  { value: "Urgent", label: "Urgent" },
  { value: "High", label: "High" },
  { value: "Medium", label: "Medium" },
  { value: "Low", label: "Low" },
];

const SORT_OPTIONS = [
  { value: "due", label: "Due date" },
  { value: "priority", label: "Priority" },
  { value: "title", label: "Title (A-Z)" },
];

const PRIORITY_WEIGHT: Record<Priority, number> = {
  Urgent: 4,
  High: 3,
  Medium: 2,
  Low: 1,
};

export default function TasksPage() {
  const user = useCurrentUser();
  const tasks = useFlowDeskStore((s) => s.tasks);
  const projects = useFlowDeskStore((s) => s.projects);
  const users = useFlowDeskStore((s) => s.users);
  const globalSearch = useFlowDeskStore((s) => s.globalSearch);
  const moveTaskStatus = useFlowDeskStore((s) => s.moveTaskStatus);
  const deleteTask = useFlowDeskStore((s) => s.deleteTask);

  const [tab, setTab] = useState("all");
  const [search, setSearch] = useState(globalSearch);
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [sortBy, setSortBy] = useState("due");
  const [viewMode, setViewMode] = useState<"table" | "board">("table");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [defaultStatus, setDefaultStatus] = useState<TaskStatus>("To Do");
  const [deletingTask, setDeletingTask] = useState<Task | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = tasks.filter((t) => {
      if (tab === "mine" && t.assigneeId !== user.id) return false;
      if (tab === "created" && t.creatorId !== user.id) return false;
      if (tab === "completed" && t.status !== "Completed") return false;
      if (statusFilter !== "all" && t.status !== statusFilter) return false;
      if (priorityFilter !== "all" && t.priority !== priorityFilter) return false;
      if (!q) return true;
      return (
        t.title.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === "priority") return PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
      if (sortBy === "title") return a.title.localeCompare(b.title);
      return a.dueDate.localeCompare(b.dueDate);
    });
  }, [tasks, tab, user.id, search, statusFilter, priorityFilter, sortBy]);

  const openAddTask = (status: TaskStatus = "To Do") => {
    setEditingTask(null);
    setDefaultStatus(status);
    setModalOpen(true);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Tasks"
        description="Track, prioritize, and complete tasks across all projects."
        badge={<Badge variant="secondary">{filtered.length} shown</Badge>}
        actions={
          <Button onClick={() => openAddTask("To Do")}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Create Task
          </Button>
        }
      />

      {/* Tabs + view switcher */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Tabs value={tab} onValueChange={setTab}>
          <TabsList className="flex-wrap h-auto">
            <TabsTrigger value="all">All Tasks</TabsTrigger>
            <TabsTrigger value="mine">My Tasks</TabsTrigger>
            <TabsTrigger value="created">Assigned by Me</TabsTrigger>
            <TabsTrigger value="completed">Completed</TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="inline-flex items-center rounded-lg border border-border bg-card p-1 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setViewMode("table")}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
              viewMode === "table"
                ? "bg-primary/10 text-primary"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Table2 className="h-3.5 w-3.5" />
            List
          </button>
          <button
            type="button"
            onClick={() => setViewMode("board")}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
              viewMode === "board"
                ? "bg-primary/10 text-primary"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Columns3 className="h-3.5 w-3.5" />
            Board
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2.5">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search tasks..."
          className="w-full sm:w-64"
        />
        <FilterDropdown
          value={statusFilter}
          onChange={setStatusFilter}
          options={STATUS_OPTIONS}
          placeholder="Status"
          className="w-[150px]"
        />
        <FilterDropdown
          value={priorityFilter}
          onChange={setPriorityFilter}
          options={PRIORITY_OPTIONS}
          placeholder="Priority"
          className="w-[150px]"
        />
        <FilterDropdown
          value={sortBy}
          onChange={setSortBy}
          options={SORT_OPTIONS}
          placeholder="Sort by"
          className="w-[140px]"
        />
      </div>

      {filtered.length === 0 && viewMode === "table" ? (
        <EmptyState
          icon={CheckSquare}
          title="No matching tasks"
          description="Try clearing a filter or create a new task."
          action={<Button onClick={() => openAddTask("To Do")}>Create Task</Button>}
        />
      ) : viewMode === "table" ? (
        <TaskTable
          tasks={filtered}
          projects={projects}
          users={users}
          onEdit={(t) => {
            setEditingTask(t);
            setModalOpen(true);
          }}
          onDelete={(t) => setDeletingTask(t)}
          onToggleComplete={(t) =>
            moveTaskStatus(t.id, t.status === "Completed" ? "To Do" : "Completed")
          }
        />
      ) : (
        <KanbanBoard
          tasks={filtered}
          users={users}
          projects={projects}
          onAddTask={openAddTask}
          onEditTask={(t) => {
            setEditingTask(t);
            setModalOpen(true);
          }}
          onDeleteTask={(t) => setDeletingTask(t)}
          onMoveStatus={moveTaskStatus}
        />
      )}

      <CreateTaskModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        task={editingTask}
        defaultStatus={defaultStatus}
      />

      <ConfirmationDialog
        open={Boolean(deletingTask)}
        onOpenChange={(open) => !open && setDeletingTask(null)}
        title="Delete task?"
        description={`Are you sure you want to delete "${deletingTask?.title ?? ""}"?`}
        confirmLabel="Delete task"
        onConfirm={() => {
          if (deletingTask) deleteTask(deletingTask.id);
        }}
      />
    </div>
  );
}
