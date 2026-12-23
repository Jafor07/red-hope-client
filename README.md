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
| 2 | Authentication (Better Auth + JWT) | ✅ Done |
| 3 | Homepage, navbar, footer, contact form | ✅ Done |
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
    (site)/layout.js                # public site layout: server-read session -> Navbar + Footer
    (site)/page.js                  # home page: banner, how it works, compatibility checker, contact
    (site)/login/page.js            # guest-only login page
    (site)/register/page.js         # guest-only registration page
    api/auth/[...all]/route.js      # Better Auth handler (sign-up, sign-in, token, jwks, ...)
    api/health/route.js             # health probe (server + database)
    dashboard/page.js               # private page (Phase 2 session checkpoint; full dashboard in Phase 4)
    unauthorized/page.js            # shown when a role is not allowed (Phase 4+)
    globals.css                     # Tailwind 4 import, daisyUI 5 theme, fonts mapping
    layout.js                       # root layout, Sora + Figtree fonts, metadata, toaster
    icon.svg                        # crimson drop favicon on navy
  components/
    BrandMark.js                    # RoktoSetu logo + drop icon
    ToastProvider.js                # react-hot-toast setup
    auth/AuthShell.js               # two-column card shared by login and register
    auth/LoginForm.js               # email + password login, safe `next` redirect
    auth/RegisterForm.js            # avatar upload + donor details + validation
    auth/LogoutButton.js            # sign out and return to /login
    site/Navbar.js                  # public navbar (guest / logged-in variants, menu below `lg`)
    site/UserMenu.js                # avatar dropdown: Dashboard + Logout
    site/UserAvatar.js              # ImageBB avatar or initials fallback
    site/Footer.js                  # navy footer with links, contact details and X icon
    site/BloodBadge.js              # signature drop-shaped blood group badge (SVG)
    site/HeroVisual.js              # decorative blood-bridge illustration in the home banner
    site/CompatibilityChecker.js    # featured red-cell compatibility tool (client component)
    site/ContactForm.js             # contact form -> POST /api/contacts (client component)
  data/
    districts.json, upazilas.json   # Bangladesh geocode data (64 districts, 497 upazilas)
  lib/
    api.js                          # API_URL + fetch helper that sends the Better Auth JWT as Bearer
    auth.js                         # server-only Better Auth config (MongoDB adapter, JWT plugin)
    auth-client.js                  # browser auth client (React + jwtClient)
    bloodCompatibility.js           # ABO/Rh red-cell donor <-> recipient tables
    constants.js                    # blood groups, roles, statuses, role labels, password length
    imgbb.js                        # avatar validation + ImageBB upload
    locations.js                    # district/upazila helpers and pair validation
    mongodb.js                      # shared MongoClient for Better Auth / server code
    redirect.js                     # getSafeNextPath (blocks open redirects)
    session.js                      # server-only getSession / requireUser / redirectIfLoggedIn
    site.js                         # contact phone/email/social placeholders (edit before launch)
    validation.js                   # client-side form checks (UX only)
```

## Authentication (Phase 2)

- **Register** (`/register`, guests only): email, name, avatar (uploaded to ImageBB, saved as `data.display_url`), blood group, district, upazila (upazila list depends on the chosen district), password (8+ characters) and confirm password. After sign-up the user is logged in and sent to `/dashboard`.
- **Login** (`/login`, guests only): email and password. `?next=/some-path` is honoured only when it is a same-site path (starts with `/`, not `//`); anything else falls back to `/dashboard`.
- **Logout**: available on the dashboard and inside the site navbar's avatar menu / mobile menu. It calls `authClient.signOut()` and returns to `/login`.
- **Sessions** survive reloads because private pages call `requireUser()` on the server (`auth.api.getSession` with `headers()`), which checks the Better Auth cookie on every request.
- **JWT for the Express API**: `authClient.token()` returns a short-lived JWT signed by Better Auth; `src/lib/api.js` sends it as `Authorization: Bearer <token>`. The Express server verifies it against `/api/auth/jwks` and reloads the user from MongoDB.
- **Server-side account rules** (in `src/lib/auth.js`, so they hold even if someone calls the auth endpoints directly): new accounts are always `role: "donor"` and `status: "active"`; name must be 2–80 characters; avatar must be an `https://` URL; upazila must belong to the selected district; profile updates cannot change `role` or `status`.
- **Rate limit**: Better Auth limits `/sign-in` and `/sign-up` requests to 3 per 10 seconds per IP in production (`next start`). If you submit the form several times in a few seconds you may see "Too many requests. Please try again later." — wait 10 seconds and retry.
- No social login, email verification or password reset (per the assignment). The first admin is created by changing `role` to `"admin"` directly in the `user` collection in MongoDB Atlas.
- A blocked user can still log in; the status check happens on protected actions (server API + guards) so blocking takes effect on the next request.

## Home page and site layout (Phase 3)

- **Navbar** (`src/components/site/Navbar.js`): guests see the logo, *Donation Requests*, *Find Donors* and **Login**; logged-in users also see *Funding* and an avatar menu with **Dashboard** and **Logout**. The session is read on the server in `src/app/(site)/layout.js`. Below the `lg` breakpoint everything collapses into a menu button so links never wrap on tablets and phones.
- **Banner**: navy hero with the heading "Give someone another tomorrow.", **Join as a donor** → `/register` and **Search Donors** → `/search`, plus a decorative blood-bridge illustration.
- **How it works**: three numbered steps (post a request, a donor accepts, donate at the hospital).
- **Featured section — compatibility checker**: pick any of the 8 blood groups to see who can donate red cells to you and who you can give red cells to. Built from the standard ABO/Rh red-cell table in `src/lib/bloodCompatibility.js` and always shows the note "The hospital always cross-matches first."
- **Contact us**: phone/email/location cards, an emergency note (call 999 or go to the nearest hospital), and a form (name, email, message) that posts to the Express API `POST /api/contacts`. The form validates on the client for quick feedback, shows server field errors, toasts success/failure, resets after success and pre-fills name/email for logged-in users. The API stores the message in the `contacts` collection.
- **Footer**: navy footer with brand blurb, X (`FaXTwitter` from `react-icons/fa6`), mail and phone buttons, explore links, "Get involved" links and contact details.
- **Placeholder contact details**: the phone number, email, location and X link in `src/lib/site.js` are placeholders. Replace them there (one file) before launch.
- **Favicon**: `src/app/icon.svg` (crimson drop on navy) replaces Next.js's default favicon.
- **Not built yet**: `/donation-requests` (Phase 6), `/search` (Phase 8) and `/funding` (Phase 9) are linked from the navbar/banner as required by the brief, but those pages arrive in their phases — until then they show the 404 page. `/dashboard` is still the Phase 2 session checkpoint until Phase 4.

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
