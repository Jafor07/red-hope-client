import Link from "next/link";
import { FiArrowRight } from "react-icons/fi";

/**
 * Temporary panel for dashboard pages whose real content arrives in a later
 * phase. The route and its role guard are already live.
 */
export default function ComingSoonPanel({
  phase,
  title,
  children,
  links = [],
}) {
  return (
    <section className="mt-6 rounded-box border border-dashed border-base-300 bg-base-100 p-6 sm:p-8">
      <span className="badge badge-accent badge-outline badge-sm font-semibold">
        {phase}
      </span>
      <h2 className="mt-3 font-display text-lg font-bold text-secondary sm:text-xl">
        {title}
      </h2>
      <div className="mt-2 max-w-2xl space-y-2 text-sm leading-6 text-base-content/65">
        {children}
      </div>
      {links.length > 0 && (
        <div className="mt-5 flex flex-wrap gap-2">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`btn btn-sm gap-2 ${
                link.primary ? "btn-primary" : "btn-outline"
              }`}
            >
              {link.label}
              <FiArrowRight aria-hidden="true" />
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
