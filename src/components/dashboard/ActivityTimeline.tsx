"use client";

import { UserAvatar } from "@/components/shared/UserAvatar";
import { formatRelativeTime } from "@/lib/utils";
import type { ActivityItem, User } from "@/types";

interface ActivityTimelineProps {
  activities: ActivityItem[];
  users: User[];
  limit?: number;
}

export function ActivityTimeline({
  activities,
  users,
  limit = 10,
}: ActivityTimelineProps) {
  const visible = activities.slice(0, limit);

  if (visible.length === 0) {
    return (
      <p className="py-6 text-center text-sm text-muted-foreground">
        No recent activity recorded yet.
      </p>
    );
  }

  return (
    <ol className="relative space-y-4 border-l border-border pl-5 ml-3">
      {visible.map((item) => {
        const actor = users.find((u) => u.id === item.actorId);
        return (
          <li key={item.id} className="relative">
            <span className="absolute -left-[33px] top-0.5 rounded-full bg-background">
              <UserAvatar user={actor} size="xs" />
            </span>
            <div className="space-y-0.5 text-sm">
              <p className="text-foreground leading-snug">
                <span className="font-semibold">{actor?.name ?? "Team member"}</span>{" "}
                <span className="text-muted-foreground">{item.message}</span>{" "}
                <span className="font-medium text-foreground">{item.targetName}</span>
              </p>
              <p className="text-xs text-muted-foreground">
                {formatRelativeTime(item.createdAt)}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
