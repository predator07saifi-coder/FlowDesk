"use client";

import { useMemo } from "react";
import { useFlowDeskStore } from "@/store/useFlowDeskStore";
import type { User } from "@/types";

export function useCurrentUser(): User {
  const users = useFlowDeskStore((s) => s.users);
  const userId = useFlowDeskStore((s) => s.auth.userId);

  return useMemo(() => {
    return users.find((u) => u.id === userId) ?? users[0];
  }, [users, userId]);
}

export function useUnreadNotificationCount(): number {
  const notifications = useFlowDeskStore((s) => s.notifications);
  return useMemo(
    () => notifications.filter((n) => !n.isRead).length,
    [notifications]
  );
}
