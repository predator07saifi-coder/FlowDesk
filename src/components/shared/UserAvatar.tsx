"use client";

import { cn } from "@/lib/utils";
import type { User } from "@/types";

interface UserAvatarProps {
  user?: Pick<User, "name" | "initials" | "color" | "avatar">;
  name?: string;
  size?: "xs" | "sm" | "md" | "lg";
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<UserAvatarProps["size"]>, string> = {
  xs: "h-6 w-6 text-[10px]",
  sm: "h-7 w-7 text-[11px]",
  md: "h-8 w-8 text-xs",
  lg: "h-10 w-10 text-sm",
};

export function UserAvatar({ user, name, size = "md", className }: UserAvatarProps) {
  const displayName = user?.name ?? name ?? "User";
  const initials =
    user?.initials ??
    displayName
      .split(" ")
      .map((p) => p[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
  const bgColor = user?.color ?? "#4f46e5";

  return (
    <span
      title={displayName}
      aria-label={displayName}
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full font-semibold text-white ring-2 ring-background select-none",
        SIZE_CLASSES[size],
        className
      )}
      style={{ backgroundColor: bgColor }}
    >
      {initials}
    </span>
  );
}

interface AvatarGroupProps {
  users: Array<Pick<User, "id" | "name" | "initials" | "color" | "avatar">>;
  max?: number;
  size?: "xs" | "sm" | "md";
}

export function AvatarGroup({ users, max = 4, size = "sm" }: AvatarGroupProps) {
  const visible = users.slice(0, max);
  const remaining = users.length - visible.length;

  return (
    <div className="flex items-center -space-x-2">
      {visible.map((u) => (
        <UserAvatar key={u.id} user={u} size={size} />
      ))}
      {remaining > 0 && (
        <span
          className={cn(
            "inline-flex shrink-0 items-center justify-center rounded-full bg-muted font-medium text-muted-foreground ring-2 ring-background",
            SIZE_CLASSES[size]
          )}
          title={`${remaining} more members`}
        >
          +{remaining}
        </span>
      )}
    </div>
  );
}
