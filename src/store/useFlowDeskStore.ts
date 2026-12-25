"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import {
  INITIAL_ACTIVITIES,
  INITIAL_CALENDAR_EVENTS,
  INITIAL_NOTIFICATION_PREFS,
  INITIAL_NOTIFICATIONS,
  INITIAL_PENDING_INVITES,
  INITIAL_PROJECTS,
  INITIAL_SESSIONS,
  INITIAL_TASKS,
  INITIAL_USERS,
  INITIAL_WORKSPACES,
} from "@/data/mock-data";
import { generateId, getInitials } from "@/lib/utils";
import type {
  ActiveToast,
  ActivityItem,
  ActivityType,
  AuthState,
  CalendarEvent,
  MockSession,
  Notification,
  NotificationPreferences,
  PendingInvite,
  Priority,
  Project,
  ProjectStatus,
  Task,
  TaskStatus,
  ThemePreference,
  User,
  UserRole,
  Workspace,
} from "@/types";

const AVATAR_COLORS = [
  "#4f46e5",
  "#0284c7",
  "#0d9488",
  "#7c3aed",
  "#d97706",
  "#e11d48",
  "#16a34a",
];

interface FlowDeskStore {
  // Hydration flag
  hasHydrated: boolean;
  setHasHydrated: (state: boolean) => void;

  // Auth (mock only — no passwords stored!)
  auth: AuthState;
  signInMock: (email?: string, name?: string) => void;
  signOutMock: () => void;

  // Theme & UI preferences
  theme: ThemePreference;
  setTheme: (theme: ThemePreference) => void;
  sidebarCollapsed: boolean;
  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  globalSearch: string;
  setGlobalSearch: (query: string) => void;

  // Workspaces
  workspaces: Workspace[];
  activeWorkspaceId: string;
  setActiveWorkspace: (workspaceId: string) => void;
  updateWorkspace: (workspaceId: string, updates: Partial<Pick<Workspace, "name" | "description">>) => void;

  // Users / Team
  users: User[];
  pendingInvites: PendingInvite[];
  updateProfile: (updates: Partial<Pick<User, "name" | "email" | "jobTitle" | "department">>) => void;
  inviteMember: (email: string, role: UserRole) => void;
  cancelInvite: (inviteId: string) => void;
  changeMemberRole: (userId: string, role: UserRole) => void;
  removeMember: (userId: string) => void;

  // Projects
  projects: Project[];
  createProject: (input: {
    name: string;
    description: string;
    status: ProjectStatus;
    priority: Priority;
    startDate: string;
    dueDate: string;
    memberIds: string[];
    color?: string;
  }) => Project;
  updateProject: (projectId: string, updates: Partial<Project>) => void;
  deleteProject: (projectId: string) => void;

  // Tasks
  tasks: Task[];
  createTask: (input: {
    title: string;
    description: string;
    projectId: string;
    assigneeId: string;
    status: TaskStatus;
    priority: Priority;
    dueDate: string;
    tags?: string[];
  }) => Task;
  updateTask: (taskId: string, updates: Partial<Task>) => void;
  moveTaskStatus: (taskId: string, status: TaskStatus) => void;
  deleteTask: (taskId: string) => void;
  addTaskComment: (taskId: string, content: string) => void;

  // Activities
  activities: ActivityItem[];
  logActivity: (input: {
    type: ActivityType;
    message: string;
    targetName: string;
    projectId?: string;
    taskId?: string;
  }) => void;

  // Calendar events
  calendarEvents: CalendarEvent[];
  addCalendarEvent: (event: Omit<CalendarEvent, "id">) => void;

  // Notifications
  notifications: Notification[];
  notificationPrefs: NotificationPreferences;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  deleteNotification: (id: string) => void;
  updateNotificationPrefs: (updates: Partial<NotificationPreferences>) => void;

  // Security mock sessions
  sessions: MockSession[];
  revokeSession: (sessionId: string) => void;

  // Ephemeral toasts
  toasts: ActiveToast[];
  pushToast: (toast: Omit<ActiveToast, "id">) => void;
  dismissToast: (id: string) => void;
}

function recomputeProjectProgress(projectId: string, tasks: Task[]): number {
  const projectTasks = tasks.filter((t) => t.projectId === projectId);
  if (projectTasks.length === 0) return 0;
  const completed = projectTasks.filter((t) => t.status === "Completed").length;
  return Math.round((completed / projectTasks.length) * 100);
}

export const useFlowDeskStore = create<FlowDeskStore>()(
  persist(
    (set, get) => ({
      hasHydrated: false,
      setHasHydrated: (state) => set({ hasHydrated: state }),

      auth: { isAuthenticated: true, userId: "u-1" },
      signInMock: (email, name) => {
        const users = get().users;
        let matched = email
          ? users.find((u) => u.email.toLowerCase() === email.toLowerCase())
          : users[0];

        if (!matched && email) {
          const displayName = name?.trim() || email.split("@")[0].replace(/[._-]/g, " ");
          const newUser: User = {
            id: generateId("u"),
            name: displayName.replace(/\b\w/g, (l) => l.toUpperCase()),
            email,
            avatar: "",
            initials: getInitials(displayName),
            color: AVATAR_COLORS[users.length % AVATAR_COLORS.length],
            role: "Owner",
            jobTitle: "Product Lead",
            joinDate: new Date().toISOString().slice(0, 10),
            status: "Active",
            department: "Product",
          };
          set({ users: [newUser, ...users] });
          matched = newUser;
        }

        set({ auth: { isAuthenticated: true, userId: matched?.id ?? "u-1" } });
      },
      signOutMock: () => set({ auth: { isAuthenticated: false, userId: "u-1" } }),

      theme: "light",
      setTheme: (theme) => set({ theme }),
      sidebarCollapsed: false,
      toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
      setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),
      globalSearch: "",
      setGlobalSearch: (query) => set({ globalSearch: query }),

      workspaces: INITIAL_WORKSPACES,
      activeWorkspaceId: "ws-1",
      setActiveWorkspace: (workspaceId) => {
        const ws = get().workspaces.find((w) => w.id === workspaceId);
        set({ activeWorkspaceId: workspaceId });
        if (ws) {
          get().pushToast({
            title: `Switched to ${ws.name}`,
            variant: "default",
          });
        }
      },
      updateWorkspace: (workspaceId, updates) => {
        set((s) => ({
          workspaces: s.workspaces.map((ws) =>
            ws.id === workspaceId ? { ...ws, ...updates } : ws
          ),
        }));
        get().pushToast({ title: "Workspace updated", variant: "success" });
      },

      users: INITIAL_USERS,
      pendingInvites: INITIAL_PENDING_INVITES,
      updateProfile: (updates) => {
        const currentUserId = get().auth.userId;
        set((s) => ({
          users: s.users.map((u) => {
            if (u.id !== currentUserId) return u;
            const nextName = updates.name ?? u.name;
            return {
              ...u,
              ...updates,
              initials: getInitials(nextName),
            };
          }),
        }));
        get().pushToast({ title: "Profile saved", variant: "success" });
      },
      inviteMember: (email, role) => {
        const newInvite: PendingInvite = {
          id: generateId("inv"),
          email,
          role,
          invitedAt: new Date().toISOString(),
        };
        set((s) => ({
          pendingInvites: [newInvite, ...s.pendingInvites],
          notifications: [
            {
              id: generateId("n"),
              type: "team_invite",
              title: "Invitation sent",
              description: `Sent a ${role} invitation to ${email}.`,
              isRead: false,
              createdAt: new Date().toISOString(),
              link: "/team",
            },
            ...s.notifications,
          ],
        }));
        get().pushToast({
          title: "Invitation sent",
          description: `${email} invited as ${role} (mock).`,
          variant: "success",
        });
      },
      cancelInvite: (inviteId) => {
        set((s) => ({
          pendingInvites: s.pendingInvites.filter((inv) => inv.id !== inviteId),
        }));
        get().pushToast({ title: "Invitation revoked", variant: "default" });
      },
      changeMemberRole: (userId, role) => {
        set((s) => ({
          users: s.users.map((u) => (u.id === userId ? { ...u, role } : u)),
        }));
        get().pushToast({ title: `Role updated to ${role}`, variant: "success" });
      },
      removeMember: (userId) => {
        const user = get().users.find((u) => u.id === userId);
        set((s) => ({
          users: s.users.filter((u) => u.id !== userId),
        }));
        get().pushToast({
          title: "Member removed",
          description: user ? `${user.name} was removed from the team.` : undefined,
          variant: "default",
        });
      },

      projects: INITIAL_PROJECTS,
      createProject: (input) => {
        const nowIso = new Date().toISOString();
        const project: Project = {
          id: generateId("p"),
          name: input.name,
          description: input.description,
          status: input.status,
          priority: input.priority,
          startDate: input.startDate,
          dueDate: input.dueDate,
          progress: input.status === "Completed" ? 100 : 0,
          memberIds: input.memberIds,
          color: input.color ?? AVATAR_COLORS[get().projects.length % AVATAR_COLORS.length],
          createdAt: nowIso,
          updatedAt: nowIso,
        };
        set((s) => ({ projects: [project, ...s.projects] }));
        get().logActivity({
          type: "project_created",
          message: "created project",
          targetName: project.name,
          projectId: project.id,
        });
        get().pushToast({
          title: "Project created",
          description: `${project.name} is ready to go.`,
          variant: "success",
        });
        return project;
      },
      updateProject: (projectId, updates) => {
        const nowIso = new Date().toISOString();
        set((s) => ({
          projects: s.projects.map((p) =>
            p.id === projectId ? { ...p, ...updates, updatedAt: nowIso } : p
          ),
        }));
        const project = get().projects.find((p) => p.id === projectId);
        if (project) {
          get().logActivity({
            type: "project_updated",
            message: "updated project",
            targetName: project.name,
            projectId: project.id,
          });
        }
        get().pushToast({ title: "Project updated", variant: "success" });
      },
      deleteProject: (projectId) => {
        const project = get().projects.find((p) => p.id === projectId);
        set((s) => ({
          projects: s.projects.filter((p) => p.id !== projectId),
          tasks: s.tasks.filter((t) => t.projectId !== projectId),
        }));
        get().pushToast({
          title: "Project deleted",
          description: project ? `${project.name} and its tasks were removed.` : undefined,
          variant: "default",
        });
      },

      tasks: INITIAL_TASKS,
      createTask: (input) => {
        const nowIso = new Date().toISOString();
        const task: Task = {
          id: generateId("t"),
          title: input.title,
          description: input.description,
          projectId: input.projectId,
          assigneeId: input.assigneeId,
          creatorId: get().auth.userId,
          status: input.status,
          priority: input.priority,
          dueDate: input.dueDate,
          createdAt: nowIso,
          updatedAt: nowIso,
          comments: [],
          tags: input.tags ?? [],
        };
        set((s) => {
          const nextTasks = [task, ...s.tasks];
          const progress = recomputeProjectProgress(task.projectId, nextTasks);
          return {
            tasks: nextTasks,
            projects: s.projects.map((p) =>
              p.id === task.projectId ? { ...p, progress, updatedAt: nowIso } : p
            ),
            notifications: [
              {
                id: generateId("n"),
                type: "task_assigned",
                title: "Task created",
                description: `'${task.title}' added to ${task.status}.`,
                isRead: false,
                createdAt: nowIso,
                link: `/projects/${task.projectId}`,
              },
              ...s.notifications,
            ],
          };
        });
        get().logActivity({
          type: "task_created",
          message: "created task",
          targetName: task.title,
          projectId: task.projectId,
          taskId: task.id,
        });
        get().pushToast({
          title: "Task created",
          description: task.title,
          variant: "success",
        });
        return task;
      },
      updateTask: (taskId, updates) => {
        const nowIso = new Date().toISOString();
        set((s) => {
          const nextTasks = s.tasks.map((t) =>
            t.id === taskId ? { ...t, ...updates, updatedAt: nowIso } : t
          );
          const updatedTask = nextTasks.find((t) => t.id === taskId);
          const nextProjects = updatedTask
            ? s.projects.map((p) =>
                p.id === updatedTask.projectId
                  ? {
                      ...p,
                      progress: recomputeProjectProgress(p.id, nextTasks),
                      updatedAt: nowIso,
                    }
                  : p
              )
            : s.projects;
          return { tasks: nextTasks, projects: nextProjects };
        });
        get().pushToast({ title: "Task updated", variant: "success" });
      },
      moveTaskStatus: (taskId, status) => {
        const existing = get().tasks.find((t) => t.id === taskId);
        if (!existing || existing.status === status) return;
        const nowIso = new Date().toISOString();
        set((s) => {
          const nextTasks = s.tasks.map((t) =>
            t.id === taskId ? { ...t, status, updatedAt: nowIso } : t
          );
          return {
            tasks: nextTasks,
            projects: s.projects.map((p) =>
              p.id === existing.projectId
                ? {
                    ...p,
                    progress: recomputeProjectProgress(p.id, nextTasks),
                    updatedAt: nowIso,
                  }
                : p
            ),
          };
        });
        get().logActivity({
          type: status === "Completed" ? "task_completed" : "task_updated",
          message: status === "Completed" ? "completed" : `moved to ${status}`,
          targetName: existing.title,
          projectId: existing.projectId,
          taskId: existing.id,
        });
      },
      deleteTask: (taskId) => {
        const existing = get().tasks.find((t) => t.id === taskId);
        set((s) => {
          const nextTasks = s.tasks.filter((t) => t.id !== taskId);
          const nextProjects = existing
            ? s.projects.map((p) =>
                p.id === existing.projectId
                  ? { ...p, progress: recomputeProjectProgress(p.id, nextTasks) }
                  : p
              )
            : s.projects;
          return { tasks: nextTasks, projects: nextProjects };
        });
        get().pushToast({ title: "Task deleted", variant: "default" });
      },
      addTaskComment: (taskId, content) => {
        const comment = {
          id: generateId("c"),
          authorId: get().auth.userId,
          content,
          createdAt: new Date().toISOString(),
        };
        set((s) => ({
          tasks: s.tasks.map((t) =>
            t.id === taskId ? { ...t, comments: [...t.comments, comment] } : t
          ),
        }));
      },

      activities: INITIAL_ACTIVITIES,
      logActivity: (input) => {
        const item: ActivityItem = {
          id: generateId("a"),
          type: input.type,
          actorId: get().auth.userId,
          projectId: input.projectId,
          taskId: input.taskId,
          message: input.message,
          targetName: input.targetName,
          createdAt: new Date().toISOString(),
        };
        set((s) => ({ activities: [item, ...s.activities].slice(0, 40) }));
      },

      calendarEvents: INITIAL_CALENDAR_EVENTS,
      addCalendarEvent: (event) => {
        set((s) => ({
          calendarEvents: [...s.calendarEvents, { ...event, id: generateId("ev") }],
        }));
      },

      notifications: INITIAL_NOTIFICATIONS,
      notificationPrefs: INITIAL_NOTIFICATION_PREFS,
      markNotificationRead: (id) => {
        set((s) => ({
          notifications: s.notifications.map((n) =>
            n.id === id ? { ...n, isRead: true } : n
          ),
        }));
      },
      markAllNotificationsRead: () => {
        set((s) => ({
          notifications: s.notifications.map((n) => ({ ...n, isRead: true })),
        }));
        get().pushToast({ title: "All notifications marked as read", variant: "success" });
      },
      deleteNotification: (id) => {
        set((s) => ({
          notifications: s.notifications.filter((n) => n.id !== id),
        }));
      },
      updateNotificationPrefs: (updates) => {
        set((s) => ({
          notificationPrefs: { ...s.notificationPrefs, ...updates },
        }));
        get().pushToast({ title: "Notification preferences saved", variant: "success" });
      },

      sessions: INITIAL_SESSIONS,
      revokeSession: (sessionId) => {
        set((s) => ({
          sessions: s.sessions.filter((sess) => sess.id !== sessionId),
        }));
        get().pushToast({ title: "Session revoked (mock)", variant: "default" });
      },

      toasts: [],
      pushToast: (toast) => {
        const id = generateId("toast");
        set((s) => ({ toasts: [...s.toasts, { ...toast, id }].slice(-4) }));
        setTimeout(() => {
          get().dismissToast(id);
        }, 3200);
      },
      dismissToast: (id) => {
        set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
      },
    }),
    {
      name: "flowdesk-storage-v1",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        auth: state.auth,
        theme: state.theme,
        sidebarCollapsed: state.sidebarCollapsed,
        workspaces: state.workspaces,
        activeWorkspaceId: state.activeWorkspaceId,
        users: state.users,
        pendingInvites: state.pendingInvites,
        projects: state.projects,
        tasks: state.tasks,
        activities: state.activities,
        calendarEvents: state.calendarEvents,
        notifications: state.notifications,
        notificationPrefs: state.notificationPrefs,
        sessions: state.sessions,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
