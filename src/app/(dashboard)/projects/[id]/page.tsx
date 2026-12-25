"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Calendar, Pencil, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EmptyState } from "@/components/shared/EmptyState";
import { PriorityBadge, StatusBadge } from "@/components/shared/StatusBadge";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { ConfirmationDialog } from "@/components/shared/ConfirmationDialog";
import { KanbanBoard } from "@/components/tasks/KanbanBoard";
import { TaskTable } from "@/components/tasks/TaskTable";
import { CreateTaskModal } from "@/components/tasks/CreateTaskModal";
import { CreateProjectModal } from "@/components/projects/CreateProjectModal";
import { ActivityTimeline } from "@/components/dashboard/ActivityTimeline";
import { useFlowDeskStore } from "@/store/useFlowDeskStore";
import { formatDate } from "@/lib/utils";
import type { Task, TaskStatus } from "@/types";

export default function ProjectDetailsPage() {
  const params = useParams<{ id: string }>();
  const projectId = params?.id;

  const projects = useFlowDeskStore((s) => s.projects);
  const tasks = useFlowDeskStore((s) => s.tasks);
  const users = useFlowDeskStore((s) => s.users);
  const activities = useFlowDeskStore((s) => s.activities);
  const moveTaskStatus = useFlowDeskStore((s) => s.moveTaskStatus);
  const deleteTask = useFlowDeskStore((s) => s.deleteTask);

  const [editProjectOpen, setEditProjectOpen] = useState(false);
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [defaultTaskStatus, setDefaultTaskStatus] = useState<TaskStatus>("To Do");
  const [deletingTask, setDeletingTask] = useState<Task | null>(null);

  const project = projects.find((p) => p.id === projectId);

  const projectTasks = useMemo(
    () => tasks.filter((t) => t.projectId === projectId),
    [tasks, projectId]
  );

  const projectActivities = useMemo(
    () => activities.filter((a) => a.projectId === projectId),
    [activities, projectId]
  );

  if (!project) {
    return (
      <div className="space-y-4">
        <Button variant="ghost" asChild>
          <Link href="/projects">
            <ArrowLeft className="h-4 w-4" />
            Back to projects
          </Link>
        </Button>
        <EmptyState
          icon={Calendar}
          title="Project not found"
          description="This project may have been deleted or does not exist."
          action={
            <Button asChild>
              <Link href="/projects">View all projects</Link>
            </Button>
          }
        />
      </div>
    );
  }

  const members = users.filter((u) => project.memberIds.includes(u.id));
  const completedCount = projectTasks.filter((t) => t.status === "Completed").length;
  const inProgressCount = projectTasks.filter((t) => t.status === "In Progress").length;
  const todoCount = projectTasks.filter((t) => t.status === "To Do").length;

  const openAddTask = (status: TaskStatus = "To Do") => {
    setEditingTask(null);
    setDefaultTaskStatus(status);
    setTaskModalOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-2 min-w-0">
          <Link
            href="/projects"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All projects
          </Link>
          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className="h-3 w-3 rounded-full shrink-0"
              style={{ backgroundColor: project.color }}
            />
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">
              {project.name}
            </h1>
            <StatusBadge status={project.status} />
            <PriorityBadge priority={project.priority} />
          </div>
          <p className="max-w-2xl text-sm text-muted-foreground">{project.description}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Button variant="outline" onClick={() => setEditProjectOpen(true)}>
            <Pencil className="h-4 w-4" />
            Edit Project
          </Button>
          <Button onClick={() => openAddTask("To Do")}>
            <Plus className="h-4 w-4" />
            Add Task
          </Button>
        </div>
      </div>

      {/* Summary strip */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <Card className="md:col-span-2">
          <CardContent className="p-4 space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-muted-foreground">Overall progress</span>
              <span className="font-semibold text-foreground">{project.progress}%</span>
            </div>
            <Progress value={project.progress} />
            <p className="text-xs text-muted-foreground">
              {completedCount} of {projectTasks.length} tasks completed
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 space-y-1">
            <p className="text-xs font-medium text-muted-foreground">Deadline</p>
            <p className="text-sm font-semibold text-foreground">
              {formatDate(project.dueDate)}
            </p>
            <p className="text-xs text-muted-foreground">
              Started {formatDate(project.startDate, "MMM d")}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 space-y-1.5">
            <p className="text-xs font-medium text-muted-foreground">
              Team ({members.length})
            </p>
            <div className="flex flex-wrap gap-1.5">
              {members.slice(0, 5).map((m) => (
                <UserAvatar key={m.id} user={m} size="xs" />
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="board" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="board">Board</TabsTrigger>
          <TabsTrigger value="list">List</TabsTrigger>
          <TabsTrigger value="activity">Activity</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>To Do</CardDescription>
                <CardTitle className="text-2xl">{todoCount}</CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>In Progress</CardDescription>
                <CardTitle className="text-2xl">{inProgressCount}</CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Completed</CardDescription>
                <CardTitle className="text-2xl">{completedCount}</CardTitle>
              </CardHeader>
            </Card>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Team Members</CardTitle>
                <CardDescription>People collaborating on this project</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {members.map((m) => (
                  <div key={m.id} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <UserAvatar user={m} size="sm" />
                      <div>
                        <p className="text-sm font-medium text-foreground">{m.name}</p>
                        <p className="text-xs text-muted-foreground">{m.jobTitle}</p>
                      </div>
                    </div>
                    <span className="text-xs text-muted-foreground">{m.role}</span>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
                <CardDescription>Latest events in this project</CardDescription>
              </CardHeader>
              <CardContent>
                <ActivityTimeline activities={projectActivities} users={users} limit={6} />
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="board">
          <KanbanBoard
            tasks={projectTasks}
            users={users}
            onAddTask={openAddTask}
            onEditTask={(t) => {
              setEditingTask(t);
              setTaskModalOpen(true);
            }}
            onDeleteTask={(t) => setDeletingTask(t)}
            onMoveStatus={moveTaskStatus}
          />
        </TabsContent>

        <TabsContent value="list">
          {projectTasks.length === 0 ? (
            <EmptyState
              icon={Plus}
              title="No tasks in this project"
              description="Create your first task to start tracking progress."
              action={<Button onClick={() => openAddTask("To Do")}>Create Task</Button>}
            />
          ) : (
            <TaskTable
              tasks={projectTasks}
              projects={projects}
              users={users}
              onEdit={(t) => {
                setEditingTask(t);
                setTaskModalOpen(true);
              }}
              onDelete={(t) => setDeletingTask(t)}
              onToggleComplete={(t) =>
                moveTaskStatus(t.id, t.status === "Completed" ? "To Do" : "Completed")
              }
            />
          )}
        </TabsContent>

        <TabsContent value="activity">
          <Card>
            <CardHeader>
              <CardTitle>Activity Timeline</CardTitle>
              <CardDescription>Chronological record of project updates</CardDescription>
            </CardHeader>
            <CardContent>
              <ActivityTimeline activities={projectActivities} users={users} limit={20} />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <CreateProjectModal
        open={editProjectOpen}
        onOpenChange={setEditProjectOpen}
        project={project}
      />
      <CreateTaskModal
        open={taskModalOpen}
        onOpenChange={setTaskModalOpen}
        task={editingTask}
        defaultProjectId={project.id}
        defaultStatus={defaultTaskStatus}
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
