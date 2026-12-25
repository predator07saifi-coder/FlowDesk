"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { format, isToday, parseISO } from "date-fns";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  FolderKanban,
  FolderPlus,
  Layers,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { StatCard } from "@/components/shared/StatCard";
import { ChartCard } from "@/components/shared/ChartCard";
import { PriorityBadge, StatusBadge } from "@/components/shared/StatusBadge";
import { ProjectProgress } from "@/components/projects/ProjectProgress";
import { CreateProjectModal } from "@/components/projects/CreateProjectModal";
import { ActivityTimeline } from "@/components/dashboard/ActivityTimeline";
import { useFlowDeskStore } from "@/store/useFlowDeskStore";
import { useCurrentUser } from "@/hooks/use-current-user";
import { WEEKLY_COMPLETION_DATA } from "@/data/mock-data";
import { formatShortDate } from "@/lib/utils";

export default function DashboardPage() {
  const user = useCurrentUser();
  const projects = useFlowDeskStore((s) => s.projects);
  const tasks = useFlowDeskStore((s) => s.tasks);
  const activities = useFlowDeskStore((s) => s.activities);
  const users = useFlowDeskStore((s) => s.users);
  const [createProjectOpen, setCreateProjectOpen] = useState(false);

  const stats = useMemo(() => {
    const activeProjects = projects.filter((p) => p.status === "In Progress").length;
    const completedTasks = tasks.filter((t) => t.status === "Completed").length;
    const pendingTasks = tasks.filter((t) => t.status !== "Completed").length;
    return {
      totalProjects: projects.length,
      activeProjects,
      completedTasks,
      pendingTasks,
    };
  }, [projects, tasks]);

  const dueToday = useMemo(
    () =>
      tasks.filter((t) => {
        if (t.status === "Completed") return false;
        try {
          return isToday(parseISO(t.dueDate));
        } catch {
          return false;
        }
      }),
    [tasks]
  );

  const upcomingTasks = useMemo(
    () => tasks.filter((t) => t.status !== "Completed").slice(0, 5),
    [tasks]
  );

  const firstName = user.name.split(" ")[0] ?? user.name;
  const todayLabel = format(new Date(), "EEEE, MMMM d, yyyy");

  return (
    <div className="space-y-6">
      {/* Welcome section */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Welcome back, {firstName}
          </h1>
          <p className="text-sm text-muted-foreground">
            {todayLabel} · You have{" "}
            <span className="font-medium text-foreground">{dueToday.length}</span>{" "}
            {dueToday.length === 1 ? "task" : "tasks"} due today across{" "}
            <span className="font-medium text-foreground">{stats.activeProjects}</span> active projects.
          </p>
        </div>
        <Button onClick={() => setCreateProjectOpen(true)} className="shrink-0 self-start sm:self-auto">
          <FolderPlus className="h-4 w-4" aria-hidden="true" />
          Create Project
        </Button>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Projects"
          value={stats.totalProjects}
          change="+2 this month"
          trend="up"
          icon={FolderKanban}
        />
        <StatCard
          title="Active Projects"
          value={stats.activeProjects}
          change="On track"
          trend="neutral"
          icon={Layers}
          iconClassName="bg-blue-500/10 text-blue-600 dark:text-blue-400"
        />
        <StatCard
          title="Completed Tasks"
          value={stats.completedTasks}
          change="+14% vs last week"
          trend="up"
          icon={CheckCircle2}
          iconClassName="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
        />
        <StatCard
          title="Pending Tasks"
          value={stats.pendingTasks}
          change={`${dueToday.length} due today`}
          trend={dueToday.length > 2 ? "down" : "neutral"}
          icon={Clock}
          iconClassName="bg-amber-500/10 text-amber-600 dark:text-amber-400"
        />
      </div>

      {/* Chart + Project Progress */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <ChartCard
          title="Weekly Productivity"
          description="Tasks completed vs created over the last 7 days"
          className="lg:col-span-2"
        >
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={WEEKLY_COMPLETION_DATA} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                <XAxis
                  dataKey="day"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    borderColor: "hsl(var(--border))",
                    borderRadius: "8px",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="completed" name="Completed" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                <Bar dataKey="created" name="Created" fill="#94a3b8" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <div className="space-y-0.5">
              <CardTitle>Project Progress</CardTitle>
              <CardDescription>Overall completion status</CardDescription>
            </div>
            <Link
              href="/projects"
              className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
            >
              View all
              <ArrowRight className="h-3 w-3" />
            </Link>
          </CardHeader>
          <CardContent>
            <ProjectProgress projects={projects} limit={5} />
          </CardContent>
        </Card>
      </div>

      {/* Task Overview + Recent Activity */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <div className="space-y-0.5">
              <CardTitle>Task Overview</CardTitle>
              <CardDescription>Upcoming and high-priority work items</CardDescription>
            </div>
            <Link
              href="/tasks"
              className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
            >
              All tasks
              <ArrowRight className="h-3 w-3" />
            </Link>
          </CardHeader>
          <CardContent>
            <div className="divide-y divide-border">
              {upcomingTasks.map((task) => {
                const proj = projects.find((p) => p.id === task.projectId);
                return (
                  <div
                    key={task.id}
                    className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <p className="truncate text-sm font-medium text-foreground">
                        {task.title}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {proj?.name ?? "General"} · Due {formatShortDate(task.dueDate)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <PriorityBadge priority={task.priority} />
                      <StatusBadge status={task.status} />
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Latest updates across the workspace</CardDescription>
          </CardHeader>
          <CardContent>
            <ActivityTimeline activities={activities} users={users} limit={6} />
          </CardContent>
        </Card>
      </div>

      <CreateProjectModal
        open={createProjectOpen}
        onOpenChange={setCreateProjectOpen}
      />
    </div>
  );
}
