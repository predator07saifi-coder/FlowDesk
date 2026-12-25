"use client";

import type { LucideIcon } from "lucide-react";
import { TrendingDown, TrendingUp } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface StatCardProps {
  title: string;
  value: string | number;
  change: string;
  trend?: "up" | "down" | "neutral";
  icon: LucideIcon;
  iconClassName?: string;
}

export function StatCard({
  title,
  value,
  change,
  trend = "up",
  icon: Icon,
  iconClassName,
}: StatCardProps) {
  return (
    <Card className="transition-shadow hover:shadow-card">
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1.5 min-w-0">
            <p className="text-sm font-medium text-muted-foreground truncate">{title}</p>
            <p className="text-2xl font-semibold tracking-tight text-foreground">{value}</p>
          </div>
          <div
            className={cn(
              "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary",
              iconClassName
            )}
          >
            <Icon className="h-5 w-5" aria-hidden="true" />
          </div>
        </div>
        <div className="mt-3 flex items-center gap-1.5 text-xs">
          {trend === "up" && (
            <span className="inline-flex items-center gap-0.5 font-medium text-emerald-600 dark:text-emerald-400">
              <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
              {change}
            </span>
          )}
          {trend === "down" && (
            <span className="inline-flex items-center gap-0.5 font-medium text-rose-600 dark:text-rose-400">
              <TrendingDown className="h-3.5 w-3.5" aria-hidden="true" />
              {change}
            </span>
          )}
          {trend === "neutral" && (
            <span className="font-medium text-muted-foreground">{change}</span>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
