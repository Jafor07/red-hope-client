import Link from "next/link";

export function DropIcon({ className = "h-5 w-5" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 2.5c-3.6 4.7-6.5 8.2-6.5 11.8a6.5 6.5 0 0 0 13 0c0-3.6-2.9-7.1-6.5-11.8Zm0 16.3a4.5 4.5 0 0 1-4.5-4.5c0-.4.3-.7.7-.7s.7.3.7.7a3.1 3.1 0 0 0 3.1 3.1c.4 0 .7.3.7.7s-.3.7-.7.7Z" />
    </svg>
  );
}

/**
 * RoktoSetu logo. `tone="light"` is for navy/dark backgrounds,
 * `tone="navy"` is for light backgrounds.
 */
export default function BrandMark({
  href = "/",
  tone = "navy",
  taglineClassName = "",
}) {
  const light = tone === "light";

  return (
    <Link href={href} className="inline-flex items-center gap-2.5">
      <span
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
          light ? "bg-white/10 text-white" : "bg-primary/10 text-primary"
        }`}
      >
        <DropIcon className="h-5 w-5" />
      </span>
      <span className="flex flex-col whitespace-nowrap leading-none">
        <span
          className={`font-display text-xl font-bold tracking-tight ${
            light ? "text-white" : "text-secondary"
          }`}
        >
          RoktoSetu
        </span>
        <span
          className={`mt-1 text-[10px] font-semibold uppercase tracking-[0.18em] ${
            light ? "text-white/60" : "text-accent"
          } ${taglineClassName}`}
        >
          Blood Donation Platform
        </span>
      </span>
    </Link>
  );
}
