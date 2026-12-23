import BrandMark from "@/components/BrandMark";

/**
 * Two-column card shared by the login and registration pages: a navy brand
 * panel on desktop and the form on the right. Collapses to one column on
 * mobile and tablet.
 */
export default function AuthShell({
  title,
  subtitle,
  asideTitle,
  asideText,
  points = [],
  children,
}) {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-8 sm:px-6 lg:py-14">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-box border border-base-300 bg-base-100 shadow-sm lg:grid-cols-[0.85fr_1.15fr]">
        <aside className="relative hidden flex-col justify-between bg-secondary p-10 text-white lg:flex">
          <BrandMark tone="light" />

          <div className="py-10">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/55">
              Every drop counts
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold leading-tight">
              {asideTitle}
            </h2>
            <p className="mt-4 text-sm leading-6 text-white/70">{asideText}</p>

            <ul className="mt-8 space-y-3">
              {points.map((point) => (
                <li key={point} className="flex items-start gap-3 text-sm text-white/85">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent text-white">
                    <svg
                      viewBox="0 0 20 20"
                      fill="currentColor"
                      className="h-3 w-3"
                      aria-hidden="true"
                    >
                      <path
                        fillRule="evenodd"
                        d="M16.7 5.3a1 1 0 0 1 0 1.4l-8 8a1 1 0 0 1-1.4 0l-4-4a1 1 0 1 1 1.4-1.4L8 12.6l7.3-7.3a1 1 0 0 1 1.4 0Z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </span>
                  {point}
                </li>
              ))}
            </ul>
          </div>

          <p className="text-xs text-white/45">
            RoktoSetu connects donors with people in need across Bangladesh.
          </p>
        </aside>

        <section className="p-6 sm:p-10">
          <div className="lg:hidden">
            <BrandMark />
          </div>

          <div className="mt-8 lg:mt-2">
            <h1 className="font-display text-2xl font-bold text-secondary sm:text-3xl">
              {title}
            </h1>
            <p className="mt-2 text-sm leading-6 text-base-content/65">
              {subtitle}
            </p>
          </div>

          <div className="mt-7">{children}</div>
        </section>
      </div>
    </main>
  );
}
