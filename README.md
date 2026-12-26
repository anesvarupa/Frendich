# frendich.

One daily question, shared privately with a small circle of friends.

Frendich is a full-stack web application built with **Next.js 16 (App Router)**, **strict TypeScript**, **Neon PostgreSQL**, **Drizzle ORM**, and **Better Auth**. There are no public feeds, follower counts, or searchable directories — every user gets a permanent `FR-XXXXXX` Friend ID and shares one daily answer only with accepted friends.

> **Try without signing up:** Click **Explore live demo** on the sign-in screen to preview the full app in an isolated, read-only guest mode backed by sample circle data and today's real daily question.

---

## Core Features

- **Daily question & rotating paintings:** 100 curated prompts paired with 14 bundled CC0 Impressionist landscapes that rotate daily at `00:00 Europe/Sarajevo`, shown consistently across Today, Today's answers, Write an answer, and the auth screens.
- **Unified Today's answers:** View your own daily answer and your friends' answers together on one screen alongside the day's painted question card.
- **Private circle by exact Friend ID:** Each account receives a permanent `FR-XXXXXX` code (omitting visually ambiguous `0`, `1`, `I`, `L`, `O`). Exact ID lookup handles all states explicitly (`incomplete`, `own_id`, `no_match`, `match`, `already_friends`, `incoming_request`, `outgoing_request`).
- **Incoming requests & strict authorization:** Friendships enforce an order-independent `pair_key` unique constraint in PostgreSQL so duplicate edges cannot exist, and accept/decline mutations verify `addressee_id = current_user.id` in both domain logic and SQL.
- **Inline animated profile & custom circular avatar cropper:** Edit your display name, bio, and profile photo directly on `/profile` without reloading the page. Photos are cropped interactively in a circular drag-and-zoom dialog, encoded to `256×256` WebP on the client, and validated by binary magic bytes on the server.
- **Isolated guest demo mode:** An `HttpOnly` demo cookie previews the complete interface (Today, Today's answers, Friends, Find a friend, Activity, Profile) without creating database rows or exposing real user data.
- **Responsive & accessible:** Built desktop-first with a refined mobile layout, keyboard focus indicators, `prefers-reduced-motion` support, and verified zero horizontal overflow across `320 / 360 / 390 / 768 / 1440 px`.

---

## Architecture & Stack Trade-offs

| Layer | Choice | Why & Trade-off |
|---|---|---|
| Framework | **Next.js 16** (App Router, Cache Components / PPR, React Compiler) | Server Components keep database queries off the client and Partial Prerendering streams auth-gated content cleanly inside `<Suspense>` boundaries. Requires explicit dynamic boundaries (`headers()` / `connection()`) around request-time data. |
| Language | **TypeScript** (`strict: true`, `noUncheckedIndexedAccess: true`) | Catches array/lookup nullability and exhaustive state-machine mismatches at compile time (e.g., all 7 Find-a-Friend outcomes). |
| Database & ORM | **Neon Serverless PostgreSQL + Drizzle ORM** | SQL-first schema (`src/db/schema.ts`) with real database constraints (`uniqueIndex`, `check`, `ON DELETE CASCADE`) and zero ORM magic. |
| Authentication | **Better Auth** (Drizzle adapter, `scrypt`, `HttpOnly` cookies) | Self-hosted auth inside our own Postgres tables (`user`, `session`, `account`, `verification`) with a `databaseHooks.user.create.before` hook that allocates a collision-free `FR-XXXXXX` code atomically on signup. |
| Avatar Storage | **`user_avatars` table + `GET /api/avatars/[userId]`** | Stores validated `256×256` WebP bytes (~12–25 KB) in a dedicated table and keeps only a short cache-busted URL (`/api/avatars/<id>?v=<ts>`) in `user.image` so session cookies stay tiny and local/Vercel deployments work at zero extra storage cost. Easy to swap behind the same route to Vercel Blob or R2 if user volume grows. |
| Motion & Styling | **Tailwind CSS v4 + Motion (`LazyMotion`)** | Design tokens mapped directly from Figma in `src/app/globals.css`; animations use spring/ease-out transitions and respect `prefers-reduced-motion`. |

### Request & Privacy Data Flow

```text
Browser (Client Component / Form)
  -> Next.js Server Action (reads HttpOnly session cookie via Better Auth)
    -> Domain validation (Zod / Unicode length / Friend ID / binary magic bytes)
      -> Drizzle ORM parameterized SQL -> Neon PostgreSQL
        -> revalidatePath() -> Server Component re-renders circle-scoped data
```

- **Circle privacy:** `getCircleAnswersPageData` queries only answers where `answers.user_id` is in the viewer's `accepted` friendships (covered by unit tests in `src/lib/answers-data.test.ts` and two-user E2E tests in `e2e/frendich.spec.ts`).
- **Security hardening:** Authenticated + `private`-cached `/api/avatars/[userId]` (`401` for anonymous, `403` for demo sessions), production rate limiting in Better Auth, generic sign-in errors, and HTTP security headers (`X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`) in `next.config.ts`.

---

## Project Structure

```text
src/
  app/
    (auth)/         # Sign in, Register, Welcome (permanent ID), Session expired
    (app)/          # Authenticated shell: Today, Write, Answers, Friends, Find, Activity, Profile
    api/
      auth/         # Better Auth route handler
      avatars/      # Authenticated binary avatar endpoint
  components/       # UI primitives, layout navigation, motion, and feature components
  db/               # Drizzle schema, Neon client, 100-question / 14-artwork catalog, idempotent seed
  domain/           # Pure business rules & tests (answers, auth, Friend IDs, profile, avatars, crop math)
  lib/              # Server data loaders, session helper, demo mode dataset, env validation
drizzle/            # Generated SQL migrations
e2e/                # Playwright end-to-end & responsive viewport verification
public/art/         # 14 bundled CC0 Impressionist landscape paintings
```

---

## Verification & Testing

- **Unit tests (Vitest):** `69` tests across `18` files covering Unicode answer limits, Friend ID formatting & lookup states, friendship authorization, circle privacy filtering, avatar binary magic-byte validation, crop geometry, demo mode isolation, and seed integrity.
- **End-to-end tests (Playwright):** `3` automated browser suites running against a real production `next start` server and Neon database:
  1. Unauthenticated redirects, `401` private avatar guard, and form validation states.
  2. Guest Demo Mode walkthrough, static Friend ID lookup, read-only guards, and navbar pill regression check.
  3. Full two-user journey (`Harun` & `Lejla`): registration, Friend ID exchange, pre-acceptance answer privacy, request acceptance, unified Today's answers, inline Profile edit, interactive circular avatar crop/upload/removal, keyboard navigation, and zero-overflow responsive checks across `320 / 360 / 390 / 768 / 1440 px`.
- **CI (`.github/workflows/ci.yml`):** Runs `typecheck`, `lint`, `test`, and `build` on pushes and pull requests.

---

## Local Setup

### Prerequisites
- Node.js `22+`
- A PostgreSQL database (configured for [Neon](https://neon.tech))

### 1. Install dependencies & configure environment

```bash
npm install
cp .env.example .env.local
```

Set the three required variables in `.env.local`:

```env
DATABASE_URL="postgresql://user:password@host/dbname?sslmode=require"
BETTER_AUTH_SECRET="replace-with-a-32-plus-character-random-secret"
BETTER_AUTH_URL="http://localhost:3000"
```

### 2. Apply migrations & seed the daily question library

```bash
npm run db:migrate
npm run db:seed
```

### 3. Run locally

```bash
npm run dev
```

Or run a production build locally:

```bash
npm run build
npm start
```

### Useful scripts

```bash
npm run typecheck   # Strict TypeScript check (tsc --noEmit)
npm run lint        # ESLint
npm test            # Vitest unit tests
npm run test:e2e    # Playwright E2E suite (boots isolated next start on port 3100)
npm run db:generate # Generate new Drizzle SQL migrations
npm run db:migrate  # Apply migrations to Postgres
npm run db:seed     # Idempotently seed the 100 daily questions
```

---

## Artwork Attribution

All daily landscape paintings bundled in `public/art/` are public-domain (CC0) works from:
- **The Art Institute of Chicago** (Claude Monet, *On the Bank of the Seine, Bennecourt*, 1868)
- **The Cleveland Museum of Art Open Access Collection** (works by Claude Monet, Alfred Sisley, Camille Pissarro, Berthe Morisot, Paul Cézanne, Vincent van Gogh, Jean Baptiste Camille Corot, Eugène Boudin, and Charles François Daubigny)
