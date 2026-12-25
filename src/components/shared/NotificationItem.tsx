"use client";

import Link from "next/link";
import {
  CheckCircle2,
  FolderKanban,
  MessageSquare,
  Trash2,
  UserPlus,
  CheckSquare,
  Check,
} from "lucide-react";
import type { Notification, NotificationType } from "@/types";
import { cn, formatRelativeTime } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const TYPE_META: Record<
  NotificationType,
  { icon: typeof CheckCircle2; bg: string; color: string }
> = {
  task_assigned: {
    icon: CheckSquare,
    bg: "bg-indigo-50 dark:bg-indigo-950/60",
    color: "text-indigo-600 dark:text-indigo-400",
  },
  task_completed: {
    icon: CheckCircle2,
    bg: "bg-emerald-50 dark:bg-emerald-950/60",
    color: "text-emerald-600 dark:text-emerald-400",
  },
  project_updated: {
    icon: FolderKanban,
    bg: "bg-blue-50 dark:bg-blue-950/60",
    color: "text-blue-600 dark:text-blue-400",
  },
  comment: {
    icon: MessageSquare,
    bg: "bg-amber-50 dark:bg-amber-950/60",
    color: "text-amber-600 dark:text-amber-400",
  },
  team_invite: {
    icon: UserPlus,
    bg: "bg-violet-50 dark:bg-violet-950/60",
    color: "text-violet-600 dark:text-violet-400",
  },
};

interface NotificationItemProps {
  notification: Notification;
  onMarkRead: (id: string) => void;
  onDelete: (id: string) => void;
}

export function NotificationItem({
  notification,
  onMarkRead,
  onDelete,
}: NotificationItemProps) {
  const meta = TYPE_META[notification.type];
  const Icon = meta.icon;

  return (
    <div
      className={cn(
        "flex items-start gap-3 rounded-xl border p-4 transition-colors",
        notification.isRead
          ? "border-border bg-card"
          : "border-primary/25 bg-primary/[0.03]"
      )}
    >
      <div
        className={cn(
          "mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg",
          meta.bg,
          meta.color
        )}
      >
        <Icon className="h-4 w-4" aria-hidden="true" />
      </div>

      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          {notification.link ? (
            <Link
              href={notification.link}
              className="text-sm font-semibold text-foreground hover:text-primary transition-colors"
              onClick={() => !notification.isRead && onMarkRead(notification.id)}
            >
              {notification.title}
            </Link>
          ) : (
            <p className="text-sm font-semibold text-foreground">{notification.title}</p>
          )}
          {!notification.isRead && (
            <span className="h-2 w-2 rounded-full bg-primary" aria-label="Unread" />
          )}
        </div>
        <p className="text-sm text-muted-foreground">{notification.description}</p>
        <p className="text-xs text-muted-foreground/80">
          {formatRelativeTime(notification.createdAt)}
        </p>
      </div>

      <div className="flex items-center gap-1 shrink-0">
        {!notification.isRead && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={() => onMarkRead(notification.id)}
            aria-label="Mark as read"
            title="Mark as read"
          >
            <Check className="h-4 w-4" />
          </Button>
        )}
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-muted-foreground hover:text-destructive"
          onClick={() => onDelete(notification.id)}
          aria-label="Delete notification"
          title="Delete notification"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
