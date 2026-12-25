"use client";

import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AlertTriangle, CheckCircle2, FolderKanban, Percent, TrendingUp } from "lucide-react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatCard } from "@/components/shared/StatCard";
import { ChartCard } from "@/components/shared/ChartCard";
import { useFlowDeskStore } from "@/store/useFlowDeskStore";
import {
  MONTHLY_COMPLETION_DATA,
  QUARTERLY_COMPLETION_DATA,
  WEEKLY_COMPLETION_DATA,
} from "@/data/mock-data";
import { isOverdue } from "@/lib/utils";

const STATUS_COLORS: Record<string, string> = {
  "To Do": "#94a3b8",
  "In Progress": "#3b82f6",
  "In Review": "#6366f1",
  Completed: "#10b981",
};

const PRIORITY_COLORS: Record<string, string> = {
  Low: "#94a3b8",
  Medium: "#3b82f6",
  High: "#f59e0b",
  Urgent: "#ef4444",
};

export default function AnalyticsPage() {
  const projects = useFlowDeskStore((s) => s.projects);
  const tasks = useFlowDeskStore((s) => s.tasks);
  const [range, setRange] = useState<"week" | "month" | "quarter">("week");

  const completionData =
    range === "week"
      ? WEEKLY_COMPLETION_DATA
      : range === "month"
      ? MONTHLY_COMPLETION_DATA
      : QUARTERLY_COMPLETION_DATA;

  const stats = useMemo(() => {
    const completed = tasks.filter((t) => t.status === "Completed").length;
    const rate = tasks.length > 0 ? Math.round((completed / tasks.length) * 100) : 0;
    const active = projects.filter((p) => p.status === "In Progress").length;
    const overdue = tasks.filter(
      (t) => t.status !== "Completed" && isOverdue(t.dueDate)
    ).length;
    return { completed, rate, active, overdue };
  }, [projects, tasks]);

  const projectProgressData = useMemo(
    () =>
      projects.slice(0, 6).map((p) => ({
        name: p.name.length > 16 ? p.name.slice(0, 15) + "…" : p.name,
        progress: p.progress,
      })),
    [projects]
  );

  const statusDistribution = useMemo(() => {
    const counts: Record<string, number> = {
      "To Do": 0,
      "In Progress": 0,
      "In Review": 0,
      Completed: 0,
    };
    tasks.forEach((t) => {
      counts[t.status] = (counts[t.status] ?? 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [tasks]);

  const priorityDistribution = useMemo(() => {
    const counts: Record<string, number> = {
      Low: 0,
      Medium: 0,
      High: 0,
      Urgent: 0,
    };
    tasks.forEach((t) => {
      counts[t.priority] = (counts[t.priority] ?? 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [tasks]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports & Analytics"
        description="Monitor velocity, delivery progress, and workload distribution."
        actions={
          <Tabs
            value={range}
            onValueChange={(v) => setRange(v as "week" | "month" | "quarter")}
          >
            <TabsList>
              <TabsTrigger value="week">7 days</TabsTrigger>
              <TabsTrigger value="month">30 days</TabsTrigger>
              <TabsTrigger value="quarter">Quarter</TabsTrigger>
            </TabsList>
          </Tabs>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard
          title="Completed Tasks"
          value={stats.completed}
          change="+14% trend"
          trend="up"
          icon={CheckCircle2}
          iconClassName="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
        />
        <StatCard
          title="Completion Rate"
          value={`${stats.rate}%`}
          change="Across all tasks"
          trend="up"
          icon={Percent}
        />
        <StatCard
          title="Active Projects"
          value={stats.active}
          change={`${projects.length} total`}
          trend="neutral"
          icon={FolderKanban}
          iconClassName="bg-blue-500/10 text-blue-600 dark:text-blue-400"
        />
        <StatCard
          title="Team Productivity"
          value="92%"
          change="+4.2% vs prior"
          trend="up"
          icon={TrendingUp}
          iconClassName="bg-violet-500/10 text-violet-600 dark:text-violet-400"
        />
        <StatCard
          title="Overdue Tasks"
          value={stats.overdue}
          change={stats.overdue > 0 ? "Needs attention" : "All on track"}
          trend={stats.overdue > 0 ? "down" : "neutral"}
          icon={AlertTriangle}
          iconClassName="bg-rose-500/10 text-rose-600 dark:text-rose-400"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <ChartCard
          title="Task Completion Trend"
          description="Completed vs newly created tasks"
        >
          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={completionData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }} />
                <YAxis tickLine={false} axisLine={false} tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    borderColor: "hsl(var(--border))",
                    borderRadius: "8px",
                    fontSize: "12px",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: "12px" }} />
                <Line type="monotone" dataKey="completed" name="Completed" stroke="hsl(var(--primary))" strokeWidth={2.5} dot={{ r: 3 }} />
                <Line type="monotone" dataKey="created" name="Created" stroke="#94a3b8" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard
          title="Project Progress Comparison"
          description="Completion percentage by project"
        >
          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={projectProgressData} layout="vertical" margin={{ top: 4, right: 20, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="hsl(var(--border))" />
                <XAxis type="number" domain={[0, 100]} tickLine={false} axisLine={false} tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }} />
                <YAxis type="category" dataKey="name" width={110} tickLine={false} axisLine={false} tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} />
                <Tooltip
                  formatter={(val: number) => [`${val}%`, "Progress"]}
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    borderColor: "hsl(var(--border))",
                    borderRadius: "8px",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="progress" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard
          title="Tasks by Status"
          description="Distribution across workflow stages"
        >
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusDistribution}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={56}
                  outerRadius={90}
                  paddingAngle={3}
                >
                  {statusDistribution.map((entry) => (
                    <Cell key={entry.name} fill={STATUS_COLORS[entry.name] ?? "#6366f1"} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    borderColor: "hsl(var(--border))",
                    borderRadius: "8px",
                    fontSize: "12px",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: "12px" }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard
          title="Tasks by Priority"
          description="Breakdown by urgency level"
        >
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={priorityDistribution} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                <XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }} />
                <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    borderColor: "hsl(var(--border))",
                    borderRadius: "8px",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="value" name="Tasks" radius={[4, 4, 0, 0]}>
                  {priorityDistribution.map((entry) => (
                    <Cell key={entry.name} fill={PRIORITY_COLORS[entry.name] ?? "#6366f1"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>
    </div>
  );
}
