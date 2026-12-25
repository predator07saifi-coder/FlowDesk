"use client";

import { useMemo, useState } from "react";
import {
  addDays,
  addMonths,
  addWeeks,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  isToday,
  startOfMonth,
  startOfWeek,
  subDays,
  subMonths,
  subWeeks,
} from "date-fns";
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PageHeader } from "@/components/shared/PageHeader";
import { CreateTaskModal } from "@/components/tasks/CreateTaskModal";
import { useFlowDeskStore } from "@/store/useFlowDeskStore";
import { cn } from "@/lib/utils";
import type { CalendarEventType } from "@/types";

interface DisplayItem {
  id: string;
  title: string;
  date: string;
  type: CalendarEventType;
  subtitle?: string;
}

const TYPE_STYLES: Record<CalendarEventType, string> = {
  task: "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-900",
  project: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-900",
  event: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-900",
};

export default function CalendarPage() {
  const tasks = useFlowDeskStore((s) => s.tasks);
  const projects = useFlowDeskStore((s) => s.projects);
  const events = useFlowDeskStore((s) => s.calendarEvents);

  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState<"month" | "week" | "day">("month");
  const [createOpen, setCreateOpen] = useState(false);
  const [selectedDueDate, setSelectedDueDate] = useState<string>(
    format(new Date(), "yyyy-MM-dd")
  );

  const items = useMemo<DisplayItem[]>(() => {
    const taskItems: DisplayItem[] = tasks.map((t) => ({
      id: `task-${t.id}`,
      title: t.title,
      date: t.dueDate,
      type: "task",
      subtitle: t.status,
    }));
    const projectItems: DisplayItem[] = projects.map((p) => ({
      id: `proj-${p.id}`,
      title: `${p.name} deadline`,
      date: p.dueDate,
      type: "project",
      subtitle: `${p.progress}% complete`,
    }));
    const eventItems: DisplayItem[] = events.map((e) => ({
      id: `ev-${e.id}`,
      title: e.title,
      date: e.date,
      type: "event",
      subtitle: e.time,
    }));
    return [...taskItems, ...projectItems, ...eventItems];
  }, [tasks, projects, events]);

  const navigate = (dir: -1 | 1) => {
    if (view === "month") {
      setCurrentDate((d) => (dir === 1 ? addMonths(d, 1) : subMonths(d, 1)));
    } else if (view === "week") {
      setCurrentDate((d) => (dir === 1 ? addWeeks(d, 1) : subWeeks(d, 1)));
    } else {
      setCurrentDate((d) => (dir === 1 ? addDays(d, 1) : subDays(d, 1)));
    }
  };

  const monthDays = useMemo(() => {
    const start = startOfWeek(startOfMonth(currentDate));
    const end = endOfWeek(endOfMonth(currentDate));
    const list: Date[] = [];
    let cursor = start;
    while (cursor <= end) {
      list.push(cursor);
      cursor = addDays(cursor, 1);
    }
    return list;
  }, [currentDate]);

  const weekDays = useMemo(() => {
    const start = startOfWeek(currentDate);
    return Array.from({ length: 7 }, (_, i) => addDays(start, i));
  }, [currentDate]);

  const getItemsForDate = (date: Date) => {
    const key = format(date, "yyyy-MM-dd");
    return items.filter((item) => item.date === key);
  };

  const openCreateOnDate = (date: Date) => {
    setSelectedDueDate(format(date, "yyyy-MM-dd"));
    setCreateOpen(true);
  };

  const headerLabel =
    view === "month"
      ? format(currentDate, "MMMM yyyy")
      : view === "week"
      ? `${format(weekDays[0], "MMM d")} – ${format(weekDays[6], "MMM d, yyyy")}`
      : format(currentDate, "EEEE, MMMM d, yyyy");

  return (
    <div className="space-y-6">
      <PageHeader
        title="Calendar"
        description="Track task deadlines, project milestones, and team events."
        actions={
          <Button onClick={() => openCreateOnDate(currentDate)}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add Task
          </Button>
        }
      />

      {/* Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setCurrentDate(new Date())}>
            Today
          </Button>
          <div className="flex items-center rounded-lg border border-border bg-card">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-8 w-8 rounded-r-none"
              onClick={() => navigate(-1)}
              aria-label="Previous"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-8 w-8 rounded-l-none border-l border-border"
              onClick={() => navigate(1)}
              aria-label="Next"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
          <h2 className="ml-1 text-base font-semibold text-foreground">
            {headerLabel}
          </h2>
        </div>

        <Tabs value={view} onValueChange={(v) => setView(v as "month" | "week" | "day")}>
          <TabsList>
            <TabsTrigger value="month">Month</TabsTrigger>
            <TabsTrigger value="week">Week</TabsTrigger>
            <TabsTrigger value="day">Day</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-indigo-500" />
          Task deadline
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
          Project deadline
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
          Team event
        </span>
      </div>

      {view === "month" && (
        <div className="overflow-x-auto rounded-xl border border-border bg-card">
          <div className="min-w-[680px]">
            <div className="grid grid-cols-7 border-b border-border bg-muted/40 text-center text-xs font-medium text-muted-foreground">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
                <div key={d} className="py-2.5">
                  {d}
                </div>
              ))}
            </div>
            <div className="grid grid-cols-7 divide-x divide-y divide-border">
              {monthDays.map((day) => {
                const dayItems = getItemsForDate(day);
                const inMonth = isSameMonth(day, currentDate);
                const today = isToday(day);
                return (
                  <div
                    key={day.toISOString()}
                    className={cn(
                      "min-h-[108px] p-2 transition-colors hover:bg-muted/25 cursor-pointer",
                      !inMonth && "bg-muted/20 text-muted-foreground/60"
                    )}
                    onClick={() => openCreateOnDate(day)}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span
                        className={cn(
                          "inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium",
                          today && "bg-primary text-primary-foreground font-semibold"
                        )}
                      >
                        {format(day, "d")}
                      </span>
                    </div>
                    <div className="space-y-1">
                      {dayItems.slice(0, 3).map((item) => (
                        <div
                          key={item.id}
                          className={cn(
                            "truncate rounded border px-1.5 py-0.5 text-[11px] font-medium",
                            TYPE_STYLES[item.type]
                          )}
                          title={item.title}
                        >
                          {item.title}
                        </div>
                      ))}
                      {dayItems.length > 3 && (
                        <p className="text-[10px] font-medium text-muted-foreground pl-1">
                          +{dayItems.length - 3} more
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {view === "week" && (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-7">
          {weekDays.map((day) => {
            const dayItems = getItemsForDate(day);
            const today = isToday(day);
            return (
              <Card
                key={day.toISOString()}
                className={cn(today && "border-primary/50")}
              >
                <CardHeader className="p-3 pb-2 flex flex-row items-center justify-between space-y-0">
                  <div>
                    <p className="text-[11px] font-medium uppercase text-muted-foreground">
                      {format(day, "EEE")}
                    </p>
                    <p className={cn("text-lg font-semibold", today && "text-primary")}>
                      {format(day, "d")}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    onClick={() => openCreateOnDate(day)}
                    aria-label={`Add task for ${format(day, "MMM d")}`}
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </Button>
                </CardHeader>
                <CardContent className="p-3 pt-1 space-y-1.5">
                  {dayItems.length === 0 ? (
                    <p className="text-xs text-muted-foreground/70 py-2">No items</p>
                  ) : (
                    dayItems.map((item) => (
                      <div
                        key={item.id}
                        className={cn(
                          "rounded-md border px-2 py-1 text-xs font-medium",
                          TYPE_STYLES[item.type]
                        )}
                      >
                        <p className="truncate">{item.title}</p>
                        {item.subtitle && (
                          <p className="text-[10px] opacity-80">{item.subtitle}</p>
                        )}
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {view === "day" && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-base">
              <CalendarIcon className="h-4 w-4 text-primary" />
              Schedule for {format(currentDate, "MMMM d, yyyy")}
            </CardTitle>
            <Badge variant="secondary">
              {getItemsForDate(currentDate).length} items
            </Badge>
          </CardHeader>
          <CardContent className="space-y-3">
            {getItemsForDate(currentDate).length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">
                No tasks, deadlines, or events scheduled for{" "}
                {isSameDay(currentDate, new Date()) ? "today" : "this day"}.
              </p>
            ) : (
              getItemsForDate(currentDate).map((item) => (
                <div
                  key={item.id}
                  className={cn(
                    "flex items-center justify-between rounded-lg border p-3.5",
                    TYPE_STYLES[item.type]
                  )}
                >
                  <div>
                    <p className="text-sm font-semibold">{item.title}</p>
                    {item.subtitle && (
                      <p className="text-xs opacity-80">{item.subtitle}</p>
                    )}
                  </div>
                  <Badge variant="outline" className="capitalize">
                    {item.type}
                  </Badge>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      )}

      <CreateTaskModal
        open={createOpen}
        onOpenChange={setCreateOpen}
        defaultDueDate={selectedDueDate}
      />
    </div>
  );
}
