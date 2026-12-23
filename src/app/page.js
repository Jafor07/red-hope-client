import Link from "next/link";

const stack = ["Next.js 16", "Tailwind CSS 4", "daisyUI 5", "MongoDB"];

/**
 * Temporary Phase 1 landing placeholder. The real homepage is built in Phase 3.
 */
export default function Home() {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-16">
      <section className="w-full max-w-2xl rounded-box border border-base-300 bg-base-100 p-8 shadow-sm sm:p-12">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="flex h-11 w-11 items-center justify-center rounded-full bg-primary/10 text-primary"
          >
            <svg
              viewBox="0 0 24 24"
              fill="currentColor"
              className="h-6 w-6"
              aria-hidden="true"
            >
              <path d="M12 2.5c-3.6 4.7-6.5 8.2-6.5 11.8a6.5 6.5 0 0 0 13 0c0-3.6-2.9-7.1-6.5-11.8Z" />
            </svg>
          </span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
              Blood Donation Platform
            </p>
            <h1 className="text-2xl font-bold text-secondary sm:text-3xl">
              RoktoSetu
            </h1>
          </div>
        </div>

        <p className="mt-6 max-w-xl text-base leading-7 text-base-content/70">
          A bridge between blood donors and people in need. The foundation is
          ready — accounts, donation requests, donor search, funding and the
          blood-donation assistant arrive in the next phases.
        </p>

        <div className="mt-6 flex flex-wrap gap-2">
          {stack.map((item) => (
            <span key={item} className="badge badge-outline badge-secondary">
              {item}
            </span>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Link href="/api/health" className="btn btn-primary btn-sm">
            Check server health
          </Link>
          <span className="text-sm text-base-content/60">
            Phase 1 of 11 — project setup complete
          </span>
        </div>
      </section>
    </main>
  );
}
