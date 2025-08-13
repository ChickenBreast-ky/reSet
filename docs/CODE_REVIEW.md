# reSet Code Review (AI-Ready)

This document summarizes key findings and provides precise, actionable tasks an AI can implement. Items are grouped by priority. Each task contains files, changes, and acceptance criteria.

## Summary
- App: Next.js App Router + Tailwind + Supabase (SSR/CSR mix)
- Auth: Supabase session via middleware + client AuthProvider
- Data: Supabase tables for habits/points; legacy Prisma remains (unused at runtime)
- Risk: Secrets present in `.env`; SQLite `dev.db` checked in
- Bugs: Next route params typing, multi-column ordering, point balance double-counting on re-save

---

## High Priority

### 1) Remove leaked secrets and hardening env usage
- Risk: `.env` includes real `GOOGLE_CLIENT_SECRET` and Supabase keys. Secrets should never be committed. `.env` is gitignored, but ensure repo history doesn’t contain them. Rotate secrets in providers.
- Files: `.env`, `.env.example`, `.gitignore`
- Changes:
  - Move local secrets to `.env.local`. Do not commit.
  - Sanitize `.env.example` (empty placeholders only).
  - Confirm `.gitignore` includes `.env`, `.env*.local` (it does), and ensure no tracked `.env` or dev DB file.
  - Add `prisma/dev.db` to `.gitignore`.
- Acceptance:
  - No secret values in repo. `.env.example` contains placeholders. `git status` shows no tracked `.env` or `prisma/dev.db`.

### 2) Fix Next route params typing in dynamic API route
- Bug: `params` typed as `Promise` and awaited. In App Router handlers, `params` is sync.
- File: `src/app/api/habits/user-habits/[id]/route.ts`
- Changes:
  - Function signatures:
    - `PUT(request: Request, { params }: { params: { id: string } })`
    - `DELETE(request: Request, { params }: { params: { id: string } })`
  - Remove `const resolvedParams = await params;` and use `params.id` directly.
- Acceptance:
  - TypeScript passes. PUT/DELETE work with a real id and no runtime type errors.

### 3) Fix multi-column ordering in Supabase query
- Bug: `.order('category, name')` is not valid for the JS client; chain `.order` calls.
- File: `src/app/api/habits/templates/route.ts`
- Changes:
  - Replace: `.select('*').eq('is_active', true).order('category, name')`
  - With: `.select('*').eq('is_active', true).order('category', { ascending: true }).order('name', { ascending: true })`
- Acceptance:
  - Templates return ordered by category then name (visually verifiable in UI).

### 4) Prevent point double-counting when re-saving a day
- Issue: Re-submitting a day deletes records and re-inserts, then logs a new point transaction and updates `user_points` with the full day’s score again. This inflates balances if a user edits the same date.
- File: `src/app/api/daily-record-v2/route.ts`
- Changes:
  - Before deletion, fetch existing records for the date and compute `previousScore` using the same habit points.
  - After computing `calculatedScore` for new submission, compute `delta = calculatedScore - previousScore`.
  - Only if `delta !== 0`:
    - Insert a single `point_transactions` row for the delta (earned/spent accordingly), with metadata including `date` and `delta`.
    - Update `user_points` by delta (adjust `balance`, and `total_earned` or `total_spent` accordingly).
- Acceptance:
  - Editing the same date changes balance only by the difference. Reposting same state yields zero delta and no new transaction.

### 5) Don’t commit SQLite dev database
- Risk: `prisma/dev.db` is present and could get committed.
- Files: `.gitignore`
- Changes:
  - Add `prisma/dev.db` to `.gitignore`.
- Acceptance:
  - `git status` shows `prisma/dev.db` untracked and ignored.

---

## Medium Priority

### 6) Replace hard reloads with stateful refresh
- Issue: In multiple places, `window.location.reload()` is used after modal saves.
- File: `src/app/settings/habits/page.tsx`
- Changes:
  - After save/delete, call a function passed down to refresh lists (e.g., refetch in `MyHabitsManagerV2`) or use `router.refresh()` where appropriate.
- Acceptance:
  - UI updates without full page reload. No flicker, state preserved.

### 7) Use real user points instead of hardcoded value
- Issue: `ClientDashboard` passes `userPoints={285}` to retro modal.
- Files: `src/components/dashboard/ClientDashboard.tsx`, `src/components/dashboard/RetroactiveRecordModal.tsx`
- Changes:
  - Load points via `/api/points` inside `ClientDashboard` and pass actual balance, or have modal fetch points itself.
- Acceptance:
  - Retro modal shows the user’s real point balance and enforces access correctly.

### 8) Centralize “ensure user exists” logic
- Duplication: User bootstrap happens in both `AuthProvider.ensureUserExists` and `POST /api/habits/user-habits`.
- Files: `src/components/providers/AuthProvider.tsx`, `src/app/api/habits/user-habits/route.ts`
- Changes:
  - Prefer server-side bootstrap upon first authenticated request (idempotent upsert) and remove/guard the client-side duplicative insert.
- Acceptance:
  - No race conditions. First login creates `user_points` once via upsert; subsequent calls are no-ops.

### 9) Minor typing/robustness
- Files: `src/lib/supabase/server.ts`
- Notes:
  - `cookies()` is synchronous in Next; `await cookies()` works but is unnecessary. Consider removing `await` to match types.
- Acceptance:
  - TS clean; no functional change.

### 10) Debug route safety
- File: `src/app/api/debug/route.ts`
- Issue: Route reveals env presence/URL. Fine for local, but guard in production.
- Changes:
  - Return 404 or minimal info when `process.env.NODE_ENV === 'production'`.
- Acceptance:
  - In production, the route does not leak env metadata.

---

## Low Priority

### 11) Clean up legacy Prisma artifacts
- Observation: Prisma schema/seed and migration script exist; runtime uses Supabase.
- Files: `prisma/**`, `scripts/migrate-to-supabase.js`
- Suggestion:
  - Keep migration script/documentation, but mark Prisma as legacy in README. Optionally remove Prisma deps from `package.json` if no longer used.

### 12) Package hygiene
- Issue: `package.json` lists `"node"` as a dependency (unusual and unnecessary).
- File: `package.json`
- Changes:
  - Remove `"node"` from dependencies.
- Acceptance:
  - App builds and runs; dependency tree is cleaner.

---

## Proposed Diffs (Illustrative)

1) Fix dynamic route params typing
File: `src/app/api/habits/user-habits/[id]/route.ts`

```ts
export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  // ...
  // remove: const resolvedParams = await params;
  // use: params.id
}

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  // ...
}
```

2) Fix multi-column order in templates
File: `src/app/api/habits/templates/route.ts`

```ts
const { data: templates, error } = await supabase
  .from('habit_templates')
  .select('*')
  .eq('is_active', true)
  .order('category', { ascending: true })
  .order('name', { ascending: true });
```

3) Ignore local SQLite DB
File: `.gitignore`

```diff
 # prisma
 /src/generated/prisma
 prisma/migrations/
+prisma/dev.db
```

4) Safe points delta on edit (sketch)
File: `src/app/api/daily-record-v2/route.ts`

```ts
// Before delete/insert, fetch previous
const { data: prevRecords } = await supabase
  .from('daily_habit_records')
  .select('user_habit_id, completed')
  .eq('user_id', user.id)
  .eq('date', date);

let previousScore = 0;
for (const userHabit of userHabits) {
  const prev = prevRecords?.find(r => r.user_habit_id === userHabit.id);
  if (prev) previousScore += prev.completed ? userHabit.success_points : userHabit.failure_points;
}

// ...after calculating new score (calculatedScore)
const delta = calculatedScore - previousScore;
if (delta !== 0) {
  // single transaction for delta
  // upsert user_points by delta
}
```

---

## Nice-to-Haves
- Replace `alert()` calls with a toast system.
- Extract score calculations into a shared util to avoid drift.
- Add e2e tests for retroactive access and daily record submissions.
- Configure ESLint rules for Next 15 + React 19 for stricter typing.

---

## Checklist (Quick Copy)
- [ ] Scrub secrets; rotate keys with providers
- [ ] Fix `[id]` route params typing issue
- [ ] Chain `.order` calls in templates API
- [ ] Implement points delta logic on daily re-save
- [ ] Add `prisma/dev.db` to `.gitignore`
- [ ] Remove `window.location.reload()` usages
- [ ] Use real points in dashboard/modal
- [ ] Centralize user bootstrap (server-side upsert)
- [ ] Guard debug route in production
- [ ] Remove `node` from dependencies

