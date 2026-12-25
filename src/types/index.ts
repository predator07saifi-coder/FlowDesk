export type UserRole = "Owner" | "Admin" | "Member";

export type ProjectStatus = "Planning" | "In Progress" | "On Hold" | "Completed";

export type TaskStatus = "To Do" | "In Progress" | "In Review" | "Completed";

export type Priority = "Low" | "Medium" | "High" | "Urgent";

export type NotificationType =
  | "task_assigned"
  | "task_completed"
  | "project_updated"
  | "comment"
  | "team_invite";

export type ActivityType =
  | "task_created"
  | "task_updated"
  | "task_completed"
  | "project_created"
  | "project_updated"
  | "comment"
  | "member_joined";

export type CalendarEventType = "task" | "project" | "event";

export type ThemePreference = "light" | "dark" | "system";

export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  initials: string;
  color: string;
  role: UserRole;
  jobTitle: string;
  joinDate: string;
  status: "Active" | "Invited";
  department?: string;
}

export interface Workspace {
  id: string;
  name: string;
  description: string;
  slug: string;
  plan: "Pro" | "Team" | "Enterprise";
  memberCount: number;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  status: ProjectStatus;
  priority: Priority;
  startDate: string;
  dueDate: string;
  progress: number;
  memberIds: string[];
  color: string;
  createdAt: string;
  updatedAt: string;
}

export interface TaskComment {
  id: string;
  authorId: string;
  content: string;
  createdAt: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  projectId: string;
  assigneeId: string;
  creatorId: string;
  status: TaskStatus;
  priority: Priority;
  dueDate: string;
  createdAt: string;
  updatedAt: string;
  comments: TaskComment[];
  tags: string[];
}

export interface ActivityItem {
  id: string;
  type: ActivityType;
  actorId: string;
  projectId?: string;
  taskId?: string;
  message: string;
  targetName: string;
  createdAt: string;
}

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  description: string;
  isRead: boolean;
  createdAt: string;
  link?: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  description?: string;
  date: string;
  time?: string;
  type: CalendarEventType;
  projectId?: string;
  taskId?: string;
}

export interface PendingInvite {
  id: string;
  email: string;
  role: UserRole;
  invitedAt: string;
}

export interface NotificationPreferences {
  emailNotifications: boolean;
  taskUpdates: boolean;
  projectUpdates: boolean;
  weeklyDigest: boolean;
  mentions: boolean;
}

export interface MockSession {
  id: string;
  device: string;
  browser: string;
  location: string;
  lastActive: string;
  current: boolean;
}

export interface AuthState {
  isAuthenticated: boolean;
  userId: string;
}

export interface ActiveToast {
  id: string;
  title: string;
  description?: string;
  variant?: "default" | "success" | "error";
}
