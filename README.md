# SaaS Core: Frontend

A lightweight React (Vite) UI for the multi-tenant [SaaS Core API](https://github.com/Ashutosh-kumar-code/Multitanant_Sass_Task_Backend).

| | |
|---|---|
| Live app | https://multitanant-sass-task-frontend-three.vercel.app |
| Backend API | https://multitanant-sass-task-backend.onrender.com (Swagger: https://multitanant-sass-task-backend.onrender.com/docs) |
| Backend repo | https://github.com/Ashutosh-kumar-code/Multitanant_Sass_Task_Backend |

## What it demonstrates

- **Super Admin console** (`/admin`)
  - **Plans & Features:** a plan × feature matrix of toggles (`PUT /admin/plans/:id/features/:key`), member limits, plan activation and plan creation.
  - **Tenants:** onboard a tenant together with its first admin, change a tenant's plan, and suspend or reactivate it.
- **Tenant workspace** (`/app`)
  - **Tenant switcher** in the sidebar. The selected slug is sent as the `X-Tenant-ID` header on every request, and the same JWT works for every tenant the user belongs to.
  - **Feature-gated navigation:** modules missing from the plan show 🔒 and an "upgrade" screen. Data comes from `GET /tenant/context`. The backend enforces the same rule with a 403.
  - **Tenant-scoped operations:** projects, tasks (with assignees and statuses), reports, audit logs, and member management.
  - **Role-aware UI:** Tenant Users don't see delete buttons or member management, and can only edit tasks they own.

## Structure

```
src/
├── api.js            # fetch wrapper: Bearer token + X-Tenant-ID, error normalization
├── auth.jsx          # session context: user, memberships, active tenant, tenant context
├── App.jsx           # routes split by role (super admin vs tenant user)
├── components/       # FeatureGate (lock screen), small UI helpers
└── pages/
    ├── LoginPage.jsx         # one-click demo accounts
    ├── admin/                # PlansPage, TenantsPage
    └── tenant/               # Overview, Projects, Tasks, Reports, AuditLogs, Members
```

## Test credentials

Password for all accounts: **`Password@123`**. The login page also has one-click buttons.

| Role | Email | Plan |
|---|---|---|
| Super Admin | `superadmin@saascore.dev` | |
| Acme Admin | `admin@acme.com` | Starter |
| Globex Admin | `admin@globex.com` | Pro |
| Globex User | `user@globex.com` | Pro |
| Initech Admin | `admin@initech.com` | Enterprise |
| Multi-tenant | `consultant@demo.com` | member of all three, for switching |

**Suggested demo flow:**
1. Log in as `admin@acme.com`. Tasks and Reports are locked on the Starter plan.
2. Log out and log in as Super Admin. Under **Plans & Features**, enable *Tasks* for Starter.
3. Log back in as Acme (or press ↻). Tasks is now unlocked, with no code change and no new token needed.
4. Log in as `consultant@demo.com` and switch organizations. Role, plan and data change with each one.

## Local setup

```bash
npm install
cp .env.example .env     # VITE_API_URL=http://localhost:4000
npm run dev              # http://localhost:5173
```

## Deploy (Vercel)

1. Import the repo in Vercel (framework preset: **Vite**).
2. Set the environment variable `VITE_API_URL=https://multitanant-sass-task-backend.onrender.com`.
3. Deploy. `vercel.json` rewrites every path to `index.html` so client-side routes work.
4. Add the Vercel URL to the backend's `CORS_ORIGINS`.
