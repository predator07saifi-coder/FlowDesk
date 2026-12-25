"use client";

import {
  DndContext,
  PointerSensor,
  KeyboardSensor,
  closestCorners,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { KanbanColumn } from "@/components/tasks/KanbanColumn";
import type { Project, Task, TaskStatus, User } from "@/types";

const COLUMNS: TaskStatus[] = ["To Do", "In Progress", "In Review", "Completed"];

interface KanbanBoardProps {
  tasks: Task[];
  users: User[];
  projects?: Project[];
  onAddTask: (status: TaskStatus) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (task: Task) => void;
  onMoveStatus: (taskId: string, status: TaskStatus) => void;
}

export function KanbanBoard({
  tasks,
  users,
  projects,
  onAddTask,
  onEditTask,
  onDeleteTask,
  onMoveStatus,
}: KanbanBoardProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor)
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;
    const taskId = String(active.id);
    const nextStatus = String(over.id) as TaskStatus;
    if (COLUMNS.includes(nextStatus)) {
      onMoveStatus(taskId, nextStatus);
    }
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragEnd={handleDragEnd}
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {COLUMNS.map((status) => (
          <KanbanColumn
            key={status}
            status={status}
            tasks={tasks.filter((t) => t.status === status)}
            users={users}
            projects={projects}
            onAddTask={onAddTask}
            onEditTask={onEditTask}
            onDeleteTask={onDeleteTask}
            onMoveStatus={onMoveStatus}
          />
        ))}
      </div>
    </DndContext>
  );
}
