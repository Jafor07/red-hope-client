# Agent notes — RoktoSetu client

Read the assignment brief (`Assignment-10_CAT_0002.pdf`) and the build guide before changing code.

## Rules

- JavaScript only. No TypeScript.
- Next.js 16 App Router, Tailwind CSS 4, daisyUI 5. Tailwind/daisyUI are configured in `src/app/globals.css` (no `tailwind.config.js`).
- Ask for keys; never invent them. Never print or commit secrets. `.env.example` has empty values; `.env*` is gitignored.
- Validate everything on the server. Never trust a role, status, user id, name or ownership sent by the browser.
- Explain in beginner-friendly language. Use Windows 11 / PowerShell-friendly commands.
- Never claim something works unless it was run. No fake success messages.
- Commit only after a completed, tested milestone with a descriptive message. No empty or padding commits, no force pushes.
- Follow the phase order in the build guide and stop after each phase for approval.

## Brand

- Name: RoktoSetu ("blood bridge").
- Colours: crimson `#B4122F` (primary actions), navy `#14213D` (sidebar, footer, headings), teal `#0F766E` (accents), background `#F4F6F8`.
- Fonts: Sora headings, Figtree body (next/font, variables `--font-sora`, `--font-figtree`).
- Signature element: drop-shaped blood group badge. Status badges: pending amber, in progress blue, done green, canceled grey.
- No template look, no heavy gradients. Equal-height cards, consistent spacing, no gobindo layout.
- Every list needs a loading skeleton, an empty state and a clear error; toast every success and failure.

## Route outline

- Public: `/`, `/donation-requests`, `/donation-requests/[id]` (logged in), `/search`, `/funding` (logged in), `/funding/success` (logged in), `/login`, `/register` (guests).
- Private: `/dashboard`, `/dashboard/profile`, `/dashboard/my-donation-requests`, `/dashboard/create-donation-request`, `/dashboard/donation-requests/[id]/edit`, `/dashboard/all-users` (admin), `/dashboard/all-blood-donation-request` (admin, volunteer).
- Utilities: `/unauthorized`, `not-found`.
- Dashboard has no top navbar: full-width layout with responsive sidebar.

## Next.js 16 reminders

- `params` and `searchParams` are Promises: `const { id } = await params;`.
- Any component using `useSearchParams` must be wrapped in `<Suspense>` or the build fails.
- `cacheComponents` is intentionally left off in `next.config.mjs` so private pages can read the session with `headers()` without prerender errors.

## Runtime notes

- `(site)/layout.js` is a public-site layout (home, login, register): reads the session on the server via `getCurrentUser()` and renders `Navbar` + `Footer`. The dashboard lives outside `(site)` and has no public navbar. Navbar links collapse into a menu below the `lg` breakpoint.
- Home page sections live in `(site)/page.js` with client parts `CompatibilityChecker` and `ContactForm` under `src/components/site/`. Contact details (phone, email, location, X link) are placeholders in `src/lib/site.js`.
- `src/lib/bloodCompatibility.js` holds the ABO/Rh red-cell donor↔recipient table used by the compatibility checker. Blood group badge: `src/components/site/BloodBadge.js` (tones `primary`, `navy`, `light`).
- `/donation-requests` is the public pending list (`PublicRequestsView` calls `GET /api/donation-requests/public` with `{ public: true }` from `src/lib/api.js`; this route must not request a JWT). `/donation-requests/[id]` is private and uses `requireUser({ next })`; it shows all request fields, an owner/blocked/non-pending-aware `DonateDialog`, and donor name/email only while `inprogress`. `/search` is the public Phase 8 donor search page; it fetches active donor accounts anonymously and shows no results until Search is submitted. `/funding` and `/funding/success` are logged-in Phase 9 pages: checkout creates a Stripe-hosted session, and success verifies the server-owned Stripe session before displaying paid status. Public-site pages include `ChatWidget`, backed only by `src/app/api/chat/route.js` and server-only Gemini environment variables.
- Dashboard lives in `src/app/dashboard/` outside `(site)` (no public navbar). `dashboard/layout.js` calls `requireUser({ next })` and renders `components/dashboard/DashboardShell.js` (navy sidebar fixed/sticky at `lg+`, off-canvas drawer below `lg`). Every dashboard page calls `requireUser({ roles, next })` itself; hiding links in `lib/dashboardNav.js` (`getDashboardNav(role, status)`) is UX only.
- `src/proxy.js` (Next 16 Proxy, matcher `/dashboard/:path*`) overwrites the request header `x-pathname` with the pathname so the layout can send logged-out visitors to `/login?next=<path>`. Keep it overwriting (never trust an incoming `x-pathname`). Next 16 uses `proxy.js`, not `middleware.js`.
- Blocked accounts are handled in two places: `getDashboardNav(role, status)` hides the create link, and `dashboard/create-donation-request/page.js` redirects `user.status !== "active"` to `/unauthorized` (the e2e expects this). The shell shows a blocked notice banner.
- Dashboard home is welcome banner + (donor only) `RecentRequests` + role quick links + profile snapshot. `RecentRequests` fetches `/api/donation-requests/mine?limit=3`, hides the whole section when the donor has no requests, and links "View my all request" → `/dashboard/my-donation-requests`. Admin/volunteer stat cards + chart arrive in Phase 7; don't fake counts.
- `all-blood-donation-request` and `all-users` are Phase 7 management pages. Admin/volunteer access is guarded server-side and again in the Express API; volunteers get status actions, admins get status/edit/delete controls.
- Donation requests (Phase 5):
  - `RequestForm` (create + edit) sends only the nine form fields; requester fields are read-only display values and no status field exists. It validates with `validateRequestForm` (`lib/validation.js`, limits in `lib/constants.js` `REQUEST_LIMITS`, kept in sync with the server), shows API `error.errors` next to inputs (`lib/api.js` attaches them), toasts every outcome and redirects to `redirectTo` (create/owner edit → `/dashboard/my-donation-requests`, admin editing someone else's request → `/dashboard/all-blood-donation-request`).
  - `MyRequestsView` derives its loading state from a `key` (`filter|page|reloadKey`) instead of calling `setState` synchronously in `useEffect` (eslint `react-hooks/set-state-in-effect`). Keep that pattern: effects only set state after `await`; retry handlers set the loading/previous state in event handlers.
  - `RequestTable` shows Done/Cancel only for `status === "inprogress"`, shows donor name + email only while in progress, and uses `ConfirmDialog` (focus starts on the safe button, Escape/overlay close, scroll lock) before DELETE. `onChanged` refetches; 404/409 also trigger it.
  - Edit page (`dashboard/donation-requests/[id]/edit/page.js`) is a server component: `requireUser`, `getRequestDoc(id)` from `lib/requests.js` (direct read-only MongoDB lookup; 24-hex `isValidRequestId` first), `notFound()` when missing, `redirect("/unauthorized")` unless `doc.requesterId === user.id || user.role === "admin"`. It passes a trimmed request to `RequestForm mode="edit"`.
- Phase 6 public/donate flow: `PublicRequestsView` has loading/empty/error/retry/pagination and `DonateDialog` sends only the JWT-backed `PATCH /api/donation-requests/:id/donate` call. Never send donor name/email/status/id in the body; the Express API owns donor fields and the atomic pending/not-owner filter.
  - `dashboardNav.js` gives *My Donation Requests* `match: ["/dashboard/donation-requests"]` and `DashboardShell.isActive` checks `href` + `match` prefixes so the edit page keeps that link highlighted.
  - Blocked accounts can still read/mine/edit/delete/status their own requests (only create and donate are blocked, per the guide): the create page redirects them to `/unauthorized`, `MyRequestsView` hides create buttons via `canCreate`, and the API enforces it on `POST`.
- Profile: `dashboard/profile/page.js` passes a trimmed user + `formKey` (remounts `ProfileForm` after save/`router.refresh()`, which returns it to view mode). `ProfileForm` sends only `{ name, image?, bloodGroup, district, upazila }` to `authClient.updateUser()`; email is `disabled readOnly` in all modes, role/status are display-only. Avatar files are only uploaded to ImageBB when Save is clicked.
- `src/lib/auth.js` `validateUserFields` drops keys whose value is `undefined` before validating: Better Auth's `/update-user` passes `{ name, image, ...additionalFields }` with `image: undefined` when a partial update omits the image, and without the cleanup every partial update fails with "A valid profile photo is required". Keep that cleanup and keep `role`/`status` deleted from update data. `validateProfileForm` in `lib/validation.js` shares checks with registration (`validateProfileFields`).
- `BrandMark` accepts `taglineClassName` (sidebar hides the tagline so it doesn't collide with the drawer close button; the mobile dashboard top bar hides it below `sm`).
- Phase 11: `vercel.json` declares the Next.js framework. Production env must use exact no-trailing-slash `BETTER_AUTH_URL`, `NEXT_PUBLIC_API_URL`, Atlas credentials, ImageBB/Gemini keys and `GEMINI_MODEL`. Deploy server first, then client, and keep all secrets server-side or in Vercel env variables.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
