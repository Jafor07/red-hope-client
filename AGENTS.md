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
