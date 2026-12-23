# RoktoSetu — Client (Blood Donation Platform)

RoktoSetu ("blood bridge") is a blood donation platform that connects donors with people who need blood. This repository is the **Next.js 16 frontend**; the Express 5 API lives in the companion repository [`red-hope-server`](https://github.com/Jafor07/red-hope-server).

- **Live URL:** _to be added after deployment (Phase 11)_
- **Backend repository:** https://github.com/Jafor07/red-hope-server
- **Assignment:** Programming Hero Assignment 10 — Blood Donation Application (CAT_0002)

## Purpose

Finding a matching donor in an emergency is hard. RoktoSetu gives people one place to:

- create a blood donation request with hospital, date, time and blood group,
- let verified, active donors accept a request (only once),
- let volunteers and admins keep requests moving from `pending` → `inprogress` → `done` / `canceled`,
- search active donors by blood group, district and upazila,
- collect small contributions through Stripe Checkout (test mode), and
- answer blood-donation questions through a Gemini-powered assistant.

## Status

The project is built in phases (see `AGENTS.md` and the build guide). Current status:

| Phase | Scope | Status |
| --- | --- | --- |
| 1 | Setup: scaffold, theme, env example, DB connection, health check | ✅ Done |
| 2 | Authentication (Better Auth + JWT) | ⏳ Planned |
| 3 | Homepage, navbar, footer, contact form | ⏳ Planned |
| 4 | Dashboard layout, guards, profile | ⏳ Planned |
| 5 | Donation request CRUD | ⏳ Planned |
| 6 | Public donation flow | ⏳ Planned |
| 7 | Admin / volunteer management | ⏳ Planned |
| 8 | Donor search | ⏳ Planned |
| 9 | Stripe funding | ⏳ Planned |
| 10 | Gemini chatbot | ⏳ Planned |
| 11 | Deployment and release | ⏳ Planned |

## Tech stack

- **Framework:** Next.js 16 (App Router, JavaScript only — no TypeScript)
- **Styling:** Tailwind CSS 4 + daisyUI 5 (configured in `src/app/globals.css`)
- **Fonts:** Sora (headings) and Figtree (body) via `next/font`
- **Auth (Phase 2):** Better Auth with the MongoDB adapter and JWT plugin
- **Database:** MongoDB Atlas (`mongodb` driver v7, shared with the server)
- **Payments (Phase 9):** Stripe Checkout (test mode, hosted checkout)
- **Images:** ImageBB for avatar uploads
- **Chatbot (Phase 10):** Gemini via `@google/genai` (server route)
- **UI extras:** `react-icons`, `recharts`, `react-hot-toast`

### npm packages

| Package | Why it is used |
| --- | --- |
| `next`, `react`, `react-dom` | App Router application |
| `better-auth` | Registration, login, sessions, JWT plugin |
| `mongodb` (v7) | Better Auth MongoDB adapter and health check |
| `tailwindcss`, `@tailwindcss/turbopack`, `daisyui` | Styling and theme |
| `@google/genai` | Gemini chatbot route |
| `react-hot-toast` | Success / error notifications |
| `recharts` | Dashboard charts |
| `react-icons` | Icons (including the X logo) |
| `eslint`, `eslint-config-next` | Linting |

## Getting started (Windows 11 / PowerShell)

Requirements: Node.js 22 or 24 LTS and npm.

```powershell
git clone https://github.com/Jafor07/red-hope-client.git
cd red-hope-client
npm install
Copy-Item .env.example .env.local
# open .env.local and fill in the values (see below)
npm run dev
```

Open http://localhost:3000. Health check: http://localhost:3000/api/health

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server on port 3000 |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |

## Environment variables

Copy `.env.example` to `.env.local`. **Never commit `.env.local`** — only `.env.example` with empty values is committed.

| Variable | Required | Notes |
| --- | --- | --- |
| `MONGODB_URI` | Yes | MongoDB Atlas connection string (same as server) |
| `DB_NAME` | Yes | Database name, default `roktosetu` (must match server) |
| `BETTER_AUTH_SECRET` | Yes | 32+ random characters; used by Better Auth |
| `BETTER_AUTH_URL` | Yes | Public URL of this client, e.g. `http://localhost:3000` (no trailing slash) |
| `NEXT_PUBLIC_API_URL` | Yes | Express API URL, e.g. `http://localhost:5000` |
| `NEXT_PUBLIC_IMGBB_API_KEY` | Phase 2 | ImageBB API key for avatar uploads |
| `GEMINI_API_KEY` | Phase 10 | Server-only Gemini API key |
| `GEMINI_MODEL` | Phase 10 | Gemini model name, default `gemini-3.8-flash` |

The client and server must use the **same** `MONGODB_URI` and `DB_NAME`. On production, `BETTER_AUTH_URL` must be the exact client origin and the server's `CLIENT_URL` must equal it.

## Project structure

```text
src/
  app/
    api/health/route.js   # Phase 1 health probe (server + database)
    globals.css           # Tailwind 4 import, daisyUI 5 theme, fonts mapping
    layout.js             # Root layout, Sora + Figtree fonts, metadata
    page.js               # Temporary Phase 1 placeholder (real home in Phase 3)
  lib/
    mongodb.js            # Shared MongoClient for Better Auth / server code
```

Later phases add `app/(site)/…` public pages, `app/dashboard/…` private pages, `app/api/auth/[...all]/route.js`, `app/api/chat/route.js`, `components/`, `data/` (districts and upazilas), and `lib/api.js`, `lib/auth.js`, `lib/auth-client.js`, `lib/session.js`.

## Role rules (enforced on the server)

| Action | Guest | Donor | Volunteer | Admin |
| --- | --- | --- | --- | --- |
| See pending requests, search donors | Yes | Yes | Yes | Yes |
| See request details, donate, fund | No | Yes | Yes | Yes |
| Create a request (active users only) | No | Yes | Yes | Yes |
| Edit / delete a request | No | Own | Own | Any |
| Mark done / canceled | No | Own | Any | Any |
| See all requests, totals and charts | No | No | Yes | Yes |
| Manage users | No | No | No | Yes |

New accounts are always `role: "donor"`, `status: "active"`. The server never trusts roles, statuses, IDs or ownership sent by the browser.

## Git workflow

- Client repository (`red-hope-client`): target 31 meaningful commits (minimum required: 20).
- Server repository (`red-hope-server`): target 17 meaningful commits (minimum required: 12).
- Commit after each completed, tested milestone. No empty or padding commits, no force pushes.
