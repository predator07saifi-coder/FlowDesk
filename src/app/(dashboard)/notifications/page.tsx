"use client";

import { useMemo, useState } from "react";
import { Bell, CheckCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PageHeader } from "@/components/shared/PageHeader";
import { EmptyState } from "@/components/shared/EmptyState";
import { NotificationItem } from "@/components/shared/NotificationItem";
import { useFlowDeskStore } from "@/store/useFlowDeskStore";

export default function NotificationsPage() {
  const notifications = useFlowDeskStore((s) => s.notifications);
  const markNotificationRead = useFlowDeskStore((s) => s.markNotificationRead);
  const markAllNotificationsRead = useFlowDeskStore((s) => s.markAllNotificationsRead);
  const deleteNotification = useFlowDeskStore((s) => s.deleteNotification);

  const [filter, setFilter] = useState<"all" | "unread">("all");

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.isRead).length,
    [notifications]
  );

  const visible = useMemo(
    () =>
      filter === "unread"
        ? notifications.filter((n) => !n.isRead)
        : notifications,
    [notifications, filter]
  );

  return (
    <div className="space-y-6 max-w-4xl">
      <PageHeader
        title="Notifications"
        description="Stay up to date with task assignments, comments, and project activity."
        badge={
          unreadCount > 0 ? (
            <Badge variant="default">{unreadCount} unread</Badge>
          ) : (
            <Badge variant="secondary">All caught up</Badge>
          )
        }
        actions={
          <Button
            variant="outline"
            onClick={markAllNotificationsRead}
            disabled={unreadCount === 0}
          >
            <CheckCheck className="h-4 w-4" aria-hidden="true" />
            Mark all as read
          </Button>
        }
      />

      <Tabs value={filter} onValueChange={(v) => setFilter(v as "all" | "unread")}>
        <TabsList>
          <TabsTrigger value="all">All ({notifications.length})</TabsTrigger>
          <TabsTrigger value="unread">Unread ({unreadCount})</TabsTrigger>
        </TabsList>
      </Tabs>

      {visible.length === 0 ? (
        <EmptyState
          icon={Bell}
          title={filter === "unread" ? "No unread notifications" : "No notifications"}
          description={
            filter === "unread"
              ? "You're all caught up on workspace updates."
              : "New updates about tasks and projects will appear here."
          }
        />
      ) : (
        <div className="space-y-3">
          {visible.map((n) => (
            <NotificationItem
              key={n.id}
              notification={n}
              onMarkRead={markNotificationRead}
              onDelete={deleteNotification}
            />
          ))}
        </div>
      )}
    </div>
  );
}
