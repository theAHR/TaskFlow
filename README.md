# TaskFlow

**TaskFlow** is an enterprise project-management platform built for Persian-speaking software teams. It combines a native RTL interface with modern tooling—Kanban boards, sprints, departments, analytics, and role-based access control—in a single Next.js application.

---

## Features

| Area | Highlights |
|------|------------|
| **Projects & tasks** | Projects, epics, sprints, priorities, story points, due dates |
| **Kanban board** | Drag-and-drop columns with optimistic updates |
| **Organization** | Departments, teams, members, capacity planning |
| **Dashboard & analytics** | KPIs, charts, and activity insights |
| **Persian RTL UI** | Vazirmatn font, Jalali dates, full RTL layout |
| **Auth & RBAC** | NextAuth credentials + five role levels |
| **Notifications** | In-app alerts for task and sprint events |
| **Admin** | User management, settings, activity logging |
| **Theming** | Light / dark mode with a soft pastel design system |

---

## Tech Stack

- **Framework:** Next.js 15 (App Router, Server Actions, Turbopack)
- **UI:** React 19, TypeScript, Tailwind CSS, shadcn/ui, Radix UI
- **Data:** Prisma ORM, PostgreSQL
- **Auth:** NextAuth.js, bcrypt
- **Forms & state:** React Hook Form, Zod, Zustand
- **Extras:** dnd-kit, Recharts, Framer Motion, date-fns-jalali

---

## Prerequisites

- **Node.js** 18+
- **PostgreSQL** 14+ (local, Docker, or hosted—e.g. Neon)
- **npm**

---

## Quick Start

### 1. Clone and install

```bash
git clone <your-repo-url>
cd TaskFlow
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
```

Edit `.env`:

```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/taskflow?schema=public"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="generate-a-long-random-string"
UPLOAD_DIR="./uploads"
```

Generate a secret:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 3. Set up the database

**Option A — Docker**

```bash
docker run --name taskflow-db \
  -e POSTGRES_PASSWORD=password \
  -e POSTGRES_DB=taskflow \
  -p 5432:5432 \
  -d postgres:16
```

**Option B — Local PostgreSQL**

```sql
CREATE DATABASE taskflow;
```

Then push the schema and seed sample data:

```bash
npx prisma db push
npm run db:seed
```

### 4. Run the app

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Demo Accounts

After seeding, you can sign in with:

| Role | Email | Password |
|------|-------|----------|
| Super Admin | `admin@taskflow.ir` | `admin123` |
| Developer | `reza@taskflow.ir` | `dev123` |

> Use the **Super Admin** account to manage users, departments, and all entities.

---

## Roles & Permissions

| Role | Capabilities |
|------|--------------|
| **Super Admin** | Full access, user management |
| **Department Manager** | Departments, teams, projects, tasks, sprints |
| **Team Lead** | Teams, projects, tasks, sprints |
| **Developer** | View tasks; update own assigned tasks (e.g. Kanban) |
| **Viewer** | Read-only access |

Permission checks live in `src/lib/constants.ts` and are enforced in Server Actions.

---

## Project Structure

```
src/
├── app/                 # Next.js App Router (pages, layouts, API routes)
│   ├── (dashboard)/     # Authenticated app shell
│   └── login/
├── actions/             # Server Actions (CRUD mutations)
├── components/          # Shared UI (layout, tables, badges)
├── features/            # Feature modules (kanban, dialogs, admin)
├── services/            # Analytics and domain services
├── store/               # Zustand client state
├── lib/                 # Auth, Prisma, RBAC, utilities
└── types/               # Shared TypeScript types

prisma/
├── schema.prisma        # Database schema
└── seed.ts              # Persian sample data
```

---

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server (Turbopack) |
| `npm run build` | Production build |
| `npm run start` | Run production server |
| `npm run lint` | ESLint |
| `npm run db:push` | Sync Prisma schema to database |
| `npm run db:migrate` | Create and apply migrations |
| `npm run db:seed` | Seed demo data |
| `npm run db:studio` | Open Prisma Studio |

---

## Main Routes

| Route | Description |
|-------|-------------|
| `/dashboard` | Overview and stats |
| `/projects` | Project list and detail (Kanban, sprints) |
| `/tasks` | All tasks |
| `/departments` | Department management |
| `/teams` | Team management |
| `/analytics` | Charts and reports |
| `/notifications` | In-app notifications |
| `/admin/users` | User administration (Super Admin) |

---

## Production Notes

- Set `NEXTAUTH_URL` to your production domain.
- Use a strong, unique `NEXTAUTH_SECRET`.
- Prefer `npm run db:migrate` over `db:push` for production schema changes.
- Hosted PostgreSQL (Neon, Supabase, RDS) works out of the box via `DATABASE_URL`.

---

## License

Private — all rights reserved.
