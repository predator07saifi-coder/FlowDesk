import type { ReactNode } from "react";
import Link from "next/link";
import { CheckCircle2, Workflow } from "lucide-react";

const HIGHLIGHTS = [
  "Plan projects with visual timelines and progress tracking",
  "Organize sprints with drag-and-drop Kanban boards",
  "Track team velocity and delivery with live analytics",
];

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen w-full grid grid-cols-1 lg:grid-cols-2 bg-background">
      {/* Left branding panel */}
      <div className="hidden lg:flex flex-col justify-between bg-slate-900 text-slate-50 p-10 xl:p-14">
        <Link href="/dashboard" className="flex items-center gap-2.5 font-semibold">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Workflow className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="text-lg tracking-tight">FlowDesk</span>
        </Link>

        <div className="max-w-md space-y-6">
          <h1 className="text-3xl font-semibold tracking-tight leading-tight">
            Ship better projects together, without the chaos.
          </h1>
          <p className="text-slate-300 text-sm leading-relaxed">
            FlowDesk brings project tracking, Kanban boards, team calendars, and
            analytics into one calm, responsive workspace.
          </p>
          <ul className="space-y-3 pt-2">
            {HIGHLIGHTS.map((item) => (
              <li key={item} className="flex items-center gap-2.5 text-sm text-slate-200">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-indigo-400" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <p className="text-xs text-slate-400">
          Demo frontend only — no real authentication server is connected.
        </p>
      </div>

      {/* Right form panel */}
      <div className="flex flex-col items-center justify-center px-6 py-12 sm:px-10">
        <div className="w-full max-w-md space-y-6">
          <div className="flex items-center justify-center gap-2 lg:hidden">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Workflow className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="text-lg font-semibold tracking-tight text-foreground">
              FlowDesk
            </span>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
