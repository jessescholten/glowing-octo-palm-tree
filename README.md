# HybridTrack — Hybrid Athlete Dashboard

A production-minded MVP training tracker for hybrid athletes combining marathon training, Murph preparation, and hypertrophy.

## Stack

| Layer | Tech |
|---|---|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS v3 (dark-first) |
| Database | SQLite (dev) → PostgreSQL (prod) via Prisma |
| Auth | NextAuth.js v4 (credentials + future OAuth) |
| Charts | Recharts |
| Forms | React Hook Form + Zod |

## Getting started

### 1. Install dependencies

```bash
npm install
```

### 2. Set up environment

```bash
cp .env.example .env
# Edit .env — defaults work for local SQLite dev
```

### 3. Push database schema and seed

```bash
npm run db:push
npm run db:seed
```

### 4. Run dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

**Demo login:** `athlete@hybrid.dev` / `password123`

---

## Key features

- **Dashboard** — Today's workouts, anchor day callout, recovery indicator, week progress
- **Weekly Planner** — Full 7-day board with morning/evening split, completion status
- **Session Detail** — Exercise plan, logging forms, readiness warnings
- **Run Logging** — Distance, duration, pace, HR, RPE
- **Strength Logging** — Exercise-by-exercise sets/reps/weight
- **Recovery Logging** — Sleep, fatigue, soreness, joint pain (drives readiness logic)
- **Bodyweight Tracking** — Trend toward 85 kg goal
- **Progress Charts** — Run volume, strength PRs, bodyweight, adherence
- **Readiness Logic** — Rule-based warnings for overload, elbow/shoulder risk, anchor session

## Readiness logic

Rule-based, not AI fluff:

- Fatigue ≥7 + Soreness ≥7 + Sleep <6.5h → overload pattern warning
- Elbow pain ≥4 → pull-up session warning
- Shoulder pain ≥6 → pressing session warning
- Saturday long run skipped → anchor missed alert
- Run volume >10% week-over-week → spike warning

Designed to be replaced or augmented by an AI coaching layer without refactoring.

## Integrations

### Strava (Phase 1 ready)
- OAuth 2.0 flow implemented
- Set `STRAVA_CLIENT_ID` + `STRAVA_CLIENT_SECRET` in `.env`
- Register app at https://www.strava.com/settings/api

### Garmin (Future — conditional)
- Garmin Connect API requires **official Garmin Developer Program access**
- Not available for personal/self-hosted apps without business approval
- Architecture is in place (`IntegrationAccount`, `SyncActivity` models)
- Do NOT advertise as available until developer access is granted

## Database reset

```bash
npm run db:reset
```

## Project structure

```
app/
  (auth)/login + register
  (dashboard)/
    page.tsx              ← Dashboard
    week/page.tsx         ← Weekly planner
    session/[id]/         ← Session detail + log forms
    progress/page.tsx     ← Progress charts
    log/page.tsx          ← Daily recovery + bodyweight log
    settings/page.tsx     ← Profile + integrations
  api/                    ← REST API routes
components/
  ui/                     ← Base components (Button, Card, Badge…)
  dashboard/              ← Dashboard cards
  planner/                ← Planner board
  session/                ← Session actions
  logging/                ← Log forms
  progress/               ← Charts
  nav/                    ← Sidebar + BottomNav
lib/
  auth.ts                 ← NextAuth config
  db.ts                   ← Prisma client singleton
  readiness.ts            ← Recovery readiness logic
  utils.ts                ← Formatters and helpers
  week-generator.ts       ← Week creation from templates
prisma/
  schema.prisma           ← Database schema
  seed.ts                 ← Full workout plan seed
```
