# Construction PMS

A Construction Project Management System built with Next.js 14, Prisma ORM, and PostgreSQL (hosted on Neon).

---

## Table of Contents

- [Architecture](#architecture)
- [Prerequisites](#prerequisites)
- [Local Setup](#local-setup)
- [Environment Variables](#environment-variables)
- [Database Management](#database-management)
- [Available Scripts](#available-scripts)
- [Project Structure](#project-structure)
- [API Routes](#api-routes)
- [Deploy to Vercel](#deploy-to-vercel)
- [Troubleshooting](#troubleshooting)

---

## Architecture

The app follows the **Next.js 14 App Router** convention with:

- **`src/app/`** — Route segments (pages and API endpoints)
- **`src/components/`** — Reusable React components
- **`src/lib/`** — Shared utilities (Prisma client singleton)
- **`prisma/schema.prisma`** — Database schema definition
- **`prisma/seed.js`** — Seed script for sample data

The Prisma client is instantiated as a singleton and stored on `globalThis` to prevent multiple connections during hot-reloading in development. In production, a single instance is reused across requests.

**Data flow:**

```
Browser → Next.js Route Handler → Prisma Client → Neon PostgreSQL
```

---

## Prerequisites

- **Node.js** 18.17+
- **npm** (comes with Node.js)
- A **Neon** account (free tier at [neon.tech](https://neon.tech)) or any PostgreSQL provider

---

## Local Setup

### Step 1: Clone and install

```bash
git clone <repo-url>
cd construction-pms
npm install
```

The `postinstall` script in `package.json` automatically runs `prisma generate` after install. If it fails, run it manually:

```bash
npx prisma generate
```

### Step 2: Set up environment variables

Create a `.env` file in the project root:

```env
DATABASE_URL="postgresql://neondb_owner:YOUR_PASSWORD@ep-YOUR_PROJECT-pooler.us-east-1.aws.neon.tech/neondb?sslmode=require"
```

**Where to get this URL:**

1. Go to [console.neon.tech](https://console.neon.tech)
2. Select your project
3. Click **Connect** → **Connection string**
4. Copy the string (make sure it includes `?sslmode=require`)
5. Replace the password placeholder with your actual password

### Step 3: Push schema to database

```bash
npx prisma db push
```

This creates all tables (`projects`, `stages`, `staff`, `expenses`, `equipment`, `subcontractors`, `comments`, `activity_logs`) in your Neon database based on `prisma/schema.prisma`.

### Step 4: Seed sample data (optional)

```bash
npx prisma db seed
```

This inserts:

- **5 projects** — Riverside Commercial Tower, Greenfield Housing Estate, Harbor Bridge Rehabilitation, Downtown Metro Station, Lakeside Medical Center
- **6 staff members** — Project Manager, Site Engineer, Safety Officer, Architect, Electrical Engineer, Civil Engineer
- **15 project stages** — Linked to projects and assigned to staff with varying statuses (completed, in_progress, pending)

### Step 5: Start development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The dashboard API is at `/api/dashboard`.

---

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | Yes | PostgreSQL connection string |

**Important notes:**

- Never commit `.env` to Git (it's in `.gitignore`)
- For Vercel deployment, add this variable in the Vercel project dashboard under **Settings → Environment Variables**
- The `.env.example` file shows the required format

---

## Database Management

### View schema

The full database schema is defined in `prisma/schema.prisma`. It includes these models:

| Model | Table Name | Description |
|-------|-----------|-------------|
| Project | `projects` | Construction projects with budget, timeline, status |
| Stage | `stages` | Project phases linked to a project |
| Staff | `staff` | Team members |
| Expense | `expenses` | Project expenses |
| Equipment | `equipment` | Tools and machinery |
| Subcontractor | `subcontractors` | External contractors |
| Comment | `comments` | Stage-level comments |
| ActivityLog | `activity_logs` | Audit trail for all actions |

### Common commands

```bash
# Push schema changes to database (creates/alters tables)
npx prisma db push

# Open Prisma Studio (GUI database browser)
npx prisma studio

# Seed sample data
npx prisma db seed

# Reset database (drops all tables and recreates)
npx prisma migrate reset

# Generate Prisma Client after schema changes
npx prisma generate
```

### Difference between db push and migrate

- **`db push`** — Syncs your schema to the database directly. Best for prototyping. No migration history.
- **`prisma migrate`** — Creates SQL migration files. Better for production with version control. This project uses `db push` for simplicity.

---

## Available Scripts

All scripts are defined in `package.json`:

```bash
npm run dev        # Start Next.js dev server (with hot reload)
npm run build      # Build for production
npm start          # Start production server (after build)
npm run db:push    # Push Prisma schema to database
npm run db:seed    # Run seed script
npm run db:studio  # Open Prisma Studio GUI
npm run lint       # Run ESLint
```

---

## Project Structure

```
construction-pms/
├── .env                  # Environment variables (gitignored)
├── .env.example          # Example env template
├── .gitignore
├── next.config.js        # Next.js configuration (Prisma external package)
├── vercel.json           # Vercel deployment config
├── package.json
├── tsconfig.json
├── tailwind.config.ts
├── postcss.config.js
├── prisma/
│   ├── schema.prisma     # Database schema
│   └── seed.js           # Seed script
└── src/
    ├── app/
    │   ├── layout.tsx     # Root layout
    │   ├── page.tsx       # Home page
    │   ├── globals.css    # Global styles
    │   └── api/
    │       └── dashboard/
    │           └── route.ts  # Dashboard API endpoint
    ├── components/        # React components
    └── lib/
        └── prisma.ts      # Prisma client singleton
```

---

## API Routes

### `GET /api/dashboard`

Returns aggregated data for the dashboard:

```json
{
  "totalProjects": 5,
  "activeProjects": 3,
  "completedProjects": 1,
  "onHoldProjects": 1,
  "totalStaff": 6,
  "totalExpenses": 0,
  "totalEquipment": 0,
  "equipmentInUse": 0,
  "equipmentAvailable": 0,
  "equipmentMaintenance": 0,
  "totalSubcontractors": 0,
  "pendingStages": 6,
  "inProgressStages": 4,
  "completedStages": 5,
  "monthlyExpenses": [],
  "projectStatuses": [
    { "status": "in_progress", "_count": 2 },
    { "status": "planning", "_count": 1 },
    { "status": "completed", "_count": 1 },
    { "status": "on_hold", "_count": 1 }
  ],
  "recentActivity": []
}
```

---

## Deploy to Vercel

### Prerequisites

- A GitHub, GitLab, or Bitbucket account
- A Neon PostgreSQL database (already set up)

### Step-by-step

#### 1. Push code to GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/YOUR_USERNAME/construction-pms.git
git branch -M main
git push -u origin main
```

#### 2. Configure Neon for Vercel access

In your Neon dashboard:

1. Go to your project → **Settings** → **IP Allow**
2. Select **"Allow traffic from anywhere"** (Vercel uses dynamic IPs, so this is required)
3. Click **Save**

Alternatively, you can use Neon's Vercel integration from the Neon dashboard for automatic setup.

#### 3. Import project on Vercel

1. Go to [vercel.com/new](https://vercel.com/new)
2. Click **Continue with GitHub** (or your Git provider)
3. Find and select the `construction-pms` repository
4. **Framework Preset:** Next.js (auto-detected from `vercel.json`)
5. **Root Directory:** Keep as `./`

#### 4. Add environment variable

Under **Environment Variables**:

- **Name:** `DATABASE_URL`
- **Value:** Your Neon connection string:
  ```
  postgresql://neondb_owner:YOUR_PASSWORD@ep-YOUR_PROJECT-pooler.us-east-1.aws.neon.tech/neondb?sslmode=require
  ```

Make sure to click **Add** — the list should show `DATABASE_URL` with a lock icon (meaning it's encrypted).

#### 5. Deploy

Click **Deploy**. Vercel will:

1. Install dependencies (`npm install`)
2. Run `postinstall` → `prisma generate` (generates Prisma client)
3. Run `next build` (builds the Next.js app)
4. Deploy to Vercel's global edge network

#### 6. Verify deployment

Once deployed:

- Click **Visit** to open your production URL
- Check `https://your-app.vercel.app/api/dashboard` — it should return JSON data

#### 7. Seed production database (optional)

After deployment, if you want sample data in production:

```bash
npx prisma db seed
```

This uses the `DATABASE_URL` from your local `.env`. Alternatively, you can SSH-like run it via Vercel CLI:

```bash
npm i -g vercel
vercel link
vercel env pull .env.production
DATABASE_URL=$(grep DATABASE_URL .env.production | cut -d '=' -f2-) npx prisma db seed
```

### Custom Domain (optional)

1. In Vercel dashboard, go to your project → **Settings** → **Domains**
2. Enter your domain and follow the DNS instructions

---

## Troubleshooting

### "The URL must start with the protocol `file:`"

The Prisma client was generated for SQLite but the schema uses PostgreSQL. Regenerate:

```bash
npx prisma generate
```

### "The table `public.projects` does not exist"

The database exists but tables haven't been created yet:

```bash
npx prisma db push
```

### "The URL must start with the protocol `prisma://`"

The Prisma client was generated with `--no-engine` (Accelerate mode). Regenerate with the engine:

```bash
npx prisma generate
```

### `EPERM` error when running Prisma commands on Windows

The dev server may be holding a lock on the Prisma engine file. Stop the dev server (Ctrl+C), then retry:

```bash
npx prisma generate
```

### `'wmic' is not recognized`

This is a harmless Windows warning from Next.js system info detection. You can ignore it — it doesn't affect functionality.

### 500 error on `/api/dashboard` after deploy

Check Vercel function logs:

1. Go to Vercel dashboard → your project → **Logs**
2. Look for the error — most likely a missing `DATABASE_URL` or a network issue connecting to Neon
3. Verify the environment variable is set correctly in Vercel project settings
