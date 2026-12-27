# FlowDesk — Project Management & Team Collaboration

FlowDesk is a responsive project-management and team-collaboration frontend built with Next.js, React, TypeScript, and Tailwind CSS. The current repository is a frontend prototype: its workflows use mock data and browser-side persistence, not a connected production backend.

## Current project status

- Interactive frontend for dashboard, projects, tasks, Kanban, calendar, team, analytics, notifications, and settings.
- Authentication screens are UI flows backed by local simulation.
- Project and workspace data are stored locally in the browser.
- No production API, database, email delivery, or real authentication provider is connected yet.

## Tech stack

- Next.js 14 (App Router) and React 18
- TypeScript
- Tailwind CSS
- Radix UI / shadcn-style components
- Zustand for client-side state
- Recharts for analytics visualizations
- `@dnd-kit` for Kanban drag-and-drop
- React Hook Form and Zod for form handling and validation
- date-fns and Lucide React

## Getting started

### Requirements

- Node.js 18 or newer
- npm 9 or newer

### Install dependencies

```bash
npm install
```

### Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Available scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run typecheck` | Run TypeScript without emitting files |
| `npm run lint` | Run the configured Next.js lint command |
| `npm run build` | Create a production build |
| `npm run start` | Start the production server |

## Main features

- **Dashboard:** KPI cards, productivity charts, project progress, task overview, and recent activity.
- **Projects:** Create, edit, delete, search, filter, sort, and switch between grid and list views.
- **Project workspace:** Overview, Kanban, list, and activity views.
- **Tasks:** Task CRUD, priorities and statuses, filtering, and drag-and-drop Kanban columns.
- **Calendar:** Monthly, weekly, and daily views for deadlines and events.
- **Team:** Member directory, role changes, mock invitations, and member management.
- **Analytics:** Date-range filters and project/task visualizations.
- **Notifications:** Read/unread filtering and notification management.
- **Settings:** Profile, workspace, appearance, notification preferences, and simulated security settings.
- **Authentication UI:** Sign-in, sign-up, forgot-password, and reset-password screens.

## Project structure

```text
src/
├── app/          # App Router pages and route layouts
├── components/   # Layout, feature, shared, and UI components
├── data/         # Mock seed data
├── hooks/        # Custom React hooks
├── lib/          # Utilities and validation
├── services/     # Frontend service/API layer
├── store/        # Client-side Zustand state
└── types/        # Shared TypeScript types
```

## Important limitations

- This repository currently contains a frontend prototype, not a complete SaaS backend.
- Authentication is simulated; do not use it to protect real user data.
- Data persistence is browser-local and is not shared across users or devices.
- Before production use, connect a real authentication system and backend/database, enforce authorization on the server, and add appropriate tests and deployment configuration.

## Environment variables and secrets

Never commit API keys, access tokens, passwords, or private environment files. Keep local secrets in ignored `.env*` files and provide only safe placeholder values in a committed `.env.example` file when needed.

## Contributing

Changes should be made on a feature branch and reviewed before merging into `main`. Keep generated folders such as `node_modules` and `.next` out of commits.
