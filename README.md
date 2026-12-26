<div align="center">

<h1>frendich.</h1>

<p><strong>One daily question, shared only with your friends.</strong></p>

<p>
  <a href="https://frendich.vercel.app"><img src="https://img.shields.io/badge/Live_Demo-frendich.vercel.app-213F33?style=flat&logo=vercel&logoColor=FAF9F5&labelColor=1D3028" alt="Live Demo" /></a>
  <a href="https://github.com/anesvarupa/Frendich/actions/workflows/ci.yml"><img src="https://github.com/anesvarupa/Frendich/actions/workflows/ci.yml/badge.svg" alt="CI" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-Portfolio%20%26%20Educational-213F33?style=flat&labelColor=FAF9F5" alt="License: Portfolio & Educational" /></a>
  <a href="https://github.com/anesvarupa/Frendich/stargazers"><img src="https://img.shields.io/github/stars/anesvarupa/Frendich?style=flat&color=213F33&labelColor=FAF9F5" alt="GitHub stars" /></a>
  <a href="https://github.com/anesvarupa/Frendich/commits/main"><img src="https://img.shields.io/github/last-commit/anesvarupa/Frendich?style=flat&color=3F6653&labelColor=FAF9F5" alt="Last commit" /></a>
  <img src="https://img.shields.io/github/repo-size/anesvarupa/Frendich?style=flat&color=3F6653&labelColor=FAF9F5" alt="Repo size" />
</p>

<p>
  <a href="#how-it-works">How it works</a> ·
  <a href="#screens">Screens</a> ·
  <a href="#stack">Stack</a> ·
  <a href="#run-locally">Run locally</a> ·
  <a href="#artwork-credits">Artwork credits</a>
</p>

<br />

<img src="docs/screenshots/today-desktop.png" alt="Frendich Today screen with daily question, Van Gogh painting, circle preview, and friend requests" width="82%" />

</div>

<br />

Most social apps turn into noisy feeds full of strangers, likes, and algorithms. Frendich strips that down to a quiet daily prompt for a small circle of real friends. Every user gets a permanent `FR-XXXXXX` Friend ID, there is no public directory, and answers stay strictly inside your accepted circle.

> **Try it live:** Visit [frendich.vercel.app](https://frendich.vercel.app) and hit **Explore live demo** on the sign-in page to browse with sample friends and today's real question, no account needed.

---

## How it works

1. **Sign up (or open the live demo).** New accounts automatically receive a permanent `FR-XXXXXX` Friend ID.
2. **Add friends by exact ID.** Share your code privately. Requests only connect two people once accepted in **Activity**.
3. **Answer once a day.** A new question and public-domain landscape painting rotate in at midnight (`Europe/Sarajevo`).
4. **Read your circle together.** **Today's answers** puts your answer and your friends' answers side by side with the day's painting.

---

## Screens

<table>
  <tr>
    <td width="50%">
      <img src="docs/screenshots/answers-desktop.png" alt="Today's answers screen showing your answer and friends' answers" width="100%" />
      <p align="center"><sub><strong>Today's answers</strong> · your answer and circle answers together</sub></p>
    </td>
    <td width="50%">
      <img src="docs/screenshots/activity-desktop.png" alt="Activity screen with incoming friend request and circle overview" width="100%" />
      <p align="center"><sub><strong>Activity</strong> · accept or decline incoming requests</sub></p>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="docs/screenshots/profile-desktop.png" alt="Profile screen with inline edit option and permanent Friend ID card" width="100%" />
      <p align="center"><sub><strong>Profile</strong> · inline editing, circular photo cropper, permanent ID</sub></p>
    </td>
    <td width="50%">
      <img src="docs/screenshots/sign-in-desktop.png" alt="Sign in screen with live daily question preview and Explore live demo button" width="100%" />
      <p align="center"><sub><strong>Sign in</strong> · live daily preview and one-click guest demo</sub></p>
    </td>
  </tr>
</table>

---

## Stack

<p>
  <img src="https://img.shields.io/badge/Next.js_16-1D3028?style=flat&logo=nextdotjs&logoColor=FAF9F5" alt="Next.js 16" />
  <img src="https://img.shields.io/badge/TypeScript-213F33?style=flat&logo=typescript&logoColor=FAF9F5" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind_CSS_v4-3F6653?style=flat&logo=tailwindcss&logoColor=FAF9F5" alt="Tailwind CSS v4" />
  <img src="https://img.shields.io/badge/Neon_PostgreSQL-213F33?style=flat&logo=postgresql&logoColor=FAF9F5" alt="Neon PostgreSQL" />
  <img src="https://img.shields.io/badge/Drizzle_ORM-3F6653?style=flat&logo=drizzle&logoColor=FAF9F5" alt="Drizzle ORM" />
  <img src="https://img.shields.io/badge/Better_Auth-1D3028?style=flat&logo=betterauth&logoColor=FAF9F5" alt="Better Auth" />
  <img src="https://img.shields.io/badge/Vitest-3F6653?style=flat&logo=vitest&logoColor=FAF9F5" alt="Vitest" />
  <img src="https://img.shields.io/badge/Playwright-213F33?style=flat&logo=playwright&logoColor=FAF9F5" alt="Playwright" />
</p>

| Area | Built with |
|---|---|
| Frontend & routing | Next.js 16 App Router (Partial Prerendering, React Compiler), strict TypeScript, Tailwind CSS v4, Motion |
| Database | Neon Serverless PostgreSQL + Drizzle ORM (`drizzle/` SQL migrations) |
| Auth & sessions | Better Auth (`scrypt` passwords, `HttpOnly` cookies, automatic `FR-XXXXXX` code hook on signup) |
| Testing & CI | 69 Vitest unit tests, 3 Playwright E2E journeys (`320px` to `1440px`), GitHub Actions |

### A few engineering choices worth noting

- **Database-enforced privacy:** Friendships store an order-independent `pair_key` unique constraint so duplicate edges can't happen. Accepting or declining checks `addressee_id` in SQL, and `/answers` only queries users with an `accepted` friendship.
- **Custom avatar cropping without external storage keys:** Uploaded photos are cropped in a circular drag-and-zoom dialog to `256×256` WebP, checked via binary magic bytes on the server, stored in a dedicated `user_avatars` table (keeping session cookies tiny), and served through `/api/avatars/[userId]` behind session auth with `private` cache headers.
- **Read-only guest demo mode:** Uses an `HttpOnly` cookie and static sample profiles paired with today's live prompt. Every write action and private avatar request is blocked for demo sessions so visitors can explore freely without touching Postgres.

---

## Run locally

### 1. Clone and install

```bash
git clone https://github.com/anesvarupa/Frendich.git
cd Frendich
npm install
```

### 2. Add environment variables

Copy `.env.example` to `.env.local` and fill in your Neon database URL and a random 32+ character secret:

```env
DATABASE_URL="postgresql://user:password@host/dbname?sslmode=require"
BETTER_AUTH_SECRET="replace-with-a-32-plus-character-random-secret"
BETTER_AUTH_URL="http://localhost:3000"
```

### 3. Migrate, seed, and start

```bash
npm run db:migrate
npm run db:seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Scripts

| Command | What it runs |
|---|---|
| `npm run dev` | Next.js dev server (Turbopack) |
| `npm run build && npm start` | Production build and local server |
| `npm run typecheck` | Strict TypeScript check (`tsc --noEmit`) |
| `npm run lint` | ESLint |
| `npm test` | 69 Vitest unit tests |
| `npm run test:e2e` | 3 Playwright E2E suites against a local production build |
| `npm run db:migrate` | Apply Drizzle migrations to Postgres |
| `npm run db:seed` | Idempotently seed the 100 daily questions |

---

## Artwork credits

All 14 daily landscape paintings bundled in `public/art/` are public-domain (CC0) museum works:

| Collection | Works included | License |
|---|---|---|
| [The Art Institute of Chicago](https://www.artic.edu/open-access/public-domain-images) | Claude Monet (*On the Bank of the Seine, Bennecourt*, 1868) | CC0 Public Domain |
| [The Cleveland Museum of Art](https://www.clevelandart.org/open-access) | Monet, Sisley, Pissarro, Morisot, Cézanne, Van Gogh, Corot, Boudin, Daubigny | CC0 Public Domain |

---

<p align="center">
  Built by <a href="https://github.com/anesvarupa">Anes Varupa</a> · Portfolio &amp; educational project
</p>
