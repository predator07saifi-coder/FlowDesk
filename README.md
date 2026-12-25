# FlowDesk — Project Management & Team Collaboration SaaS Frontend

FlowDesk is a modern, responsive project management and team collaboration frontend built with **Next.js (App Router)**, **React**, **TypeScript**, and **Tailwind CSS**. It uses realistic mock data and client-side persistence via `localStorage` so every feature works interactively without requiring a backend.

## Technologies Used

- **Next.js 14** (App Router)
- **React 18** & **TypeScript** (strict mode)
- **Tailwind CSS** with semantic design tokens and dark mode support
- **Radix UI / shadcn/ui** accessible primitives
- **Lucide React** icons
- **Recharts** responsive charts and analytics
- **@dnd-kit** drag-and-drop Kanban board
- **React Hook Form** & **Zod** form validation
- **Zustand** global state management with `localStorage` persistence
- **date-fns** date formatting and calendar math

## Getting Started

### Prerequisites

- Node.js 18+
- npm 9+

### Installation

```bash
npm install
```

### Development Commands

```bash
npm run dev        # Start local development server
npm run typecheck  # Run TypeScript type checking
npm run lint       # Run ESLint
npm run build      # Create production build
npm run start      # Start production server
```

## Project Structure

```text
src/
├── app/
│   ├── (auth)/              # Sign in, sign up, forgot/reset password
│   └── (dashboard)/         # Main app shell and feature routes
│       ├── dashboard/       # Overview dashboard & KPIs
│       ├── projects/        # Projects grid/list & project detail workspace
│       ├── tasks/           # My Tasks list & Kanban board
│       ├── calendar/        # Monthly, weekly, and daily calendar
│       ├── team/            # Team directory, roles & mock invitations
│       ├── analytics/       # Reports & Recharts visualizations
│       ├── notifications/   # Notification center
│       └── settings/        # Profile, workspace, appearance, notifications, security
├── components/
│   ├── dashboard/           # ActivityTimeline
│   ├── layout/              # AppSidebar, TopNavbar, WorkspaceSwitcher, DashboardShell
│   ├── projects/            # ProjectCard, ProjectProgress, CreateProjectModal
│   ├── shared/              # StatCard, ChartCard, StatusBadge, UserAvatar, etc.
│   ├── tasks/               # TaskCard, TaskTable, KanbanColumn, KanbanBoard, CreateTaskModal
│   ├── team/                # InviteMemberModal
│   └── ui/                  # Reusable shadcn/ui primitives
├── data/                    # Realistic mock seed data
├── hooks/                   # Custom React hooks
├── lib/                     # Utilities & Zod validation schemas
├── services/                # API service layer ready for backend integration
├── store/                   # Zustand store with localStorage persistence
└── types/                   # Centralized TypeScript types
```

## Implemented Features

- **Overview Dashboard**: KPI summary cards, weekly productivity chart, project progress bars, task overview, and recent activity timeline.
- **Projects Management**: Create, edit, and delete projects with confirmation, search/filter/sort, and grid/list view toggle.
- **Project Details Workspace**: Tabs for Overview, interactive Kanban Board, List table, and Activity timeline.
- **Task Management & Kanban Board**: Drag-and-drop task cards between columns (`To Do`, `In Progress`, `In Review`, `Completed`), quick move menu, full CRUD, priority/status filters, and automatic project progress updates.
- **Calendar**: Monthly, weekly, and daily views with task deadlines, project deadlines, team events, and click-to-add tasks.
- **Team Management**: Member directory, search, member detail dialog, role changes, mock invitations, and member removal with confirmation.
- **Reports & Analytics**: Date-range filter (`7 days`, `30 days`, `Quarter`), KPI summary cards, trend line chart, project progress bar chart, status donut chart, and priority distribution chart.
- **Notifications Center**: All/unread filters, mark as read, mark all as read, and delete notifications.
- **Settings**: Profile, workspace, appearance (light/dark/system theme), notification preferences, and mock security/session management.
- **Authentication UI**: Sign in, sign up, forgot password, and reset password with validation and show/hide password toggles.

## Current Limitations

- **Frontend only**: There is no real backend, database, or email service connected.
- **Mock authentication**: Sign-in, sign-up, and password reset screens simulate auth locally; passwords are never transmitted or stored in `localStorage`.
- **Local persistence**: Workspace data changes persist in the browser via `localStorage` and can be reset by clearing site storage.
