import Link from "next/link";
import { FaXTwitter } from "react-icons/fa6";
import { FiClock, FiMail, FiMapPin, FiPhone } from "react-icons/fi";
import BrandMark from "@/components/BrandMark";
import { SITE_CONTACT } from "@/lib/site";

const exploreLinks = [
  { href: "/", label: "Home" },
  { href: "/donation-requests", label: "Donation requests" },
  { href: "/search", label: "Find donors" },
  { href: "/funding", label: "Funding" },
];

const involvedLinks = [
  { href: "/register", label: "Join as a donor" },
  { href: "/login", label: "Log in" },
  { href: "/dashboard/create-donation-request", label: "Create a request" },
  { href: "/#compatibility", label: "Blood compatibility" },
];

/**
 * Public site footer (navy). Shown on all (site) pages, hidden on the
 * dashboard which has its own sidebar layout.
 */
export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-secondary text-white">
      <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.35fr_0.85fr_1fr_1.1fr] lg:gap-12">
          <div>
            <BrandMark tone="light" />
            <p className="mt-4 max-w-sm text-sm leading-6 text-white/65">
              RoktoSetu is a bridge between blood donors and patients across
              Bangladesh. Find the right blood group near you, post a request,
              or join as a donor — every drop counts.
            </p>
            <div className="mt-5 flex items-center gap-2.5">
              <a
                href={SITE_CONTACT.xUrl}
                target="_blank"
                rel="noreferrer noopener"
                aria-label="RoktoSetu on X"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-white/75 transition hover:border-white/40 hover:bg-white/10 hover:text-white"
              >
                <FaXTwitter className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href={`mailto:${SITE_CONTACT.email}`}
                aria-label={`Email RoktoSetu at ${SITE_CONTACT.email}`}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-white/75 transition hover:border-white/40 hover:bg-white/10 hover:text-white"
              >
                <FiMail className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href={SITE_CONTACT.phoneHref}
                aria-label={`Call RoktoSetu at ${SITE_CONTACT.phoneDisplay}`}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-white/75 transition hover:border-white/40 hover:bg-white/10 hover:text-white"
              >
                <FiPhone className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>

          <nav aria-label="Explore">
            <h2 className="font-display text-sm font-semibold uppercase tracking-[0.14em] text-white/55">
              Explore
            </h2>
            <ul className="mt-4 space-y-2.5">
              {exploreLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-white/75 transition hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Get involved">
            <h2 className="font-display text-sm font-semibold uppercase tracking-[0.14em] text-white/55">
              Get involved
            </h2>
            <ul className="mt-4 space-y-2.5">
              {involvedLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-white/75 transition hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h2 className="font-display text-sm font-semibold uppercase tracking-[0.14em] text-white/55">
              Contact
            </h2>
            <ul className="mt-4 space-y-3 text-sm text-white/75">
              <li>
                <a
                  href={SITE_CONTACT.phoneHref}
                  className="flex items-start gap-2.5 transition hover:text-white"
                >
                  <FiPhone
                    className="mt-0.5 h-4 w-4 shrink-0 text-white/45"
                    aria-hidden="true"
                  />
                  {SITE_CONTACT.phoneDisplay}
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${SITE_CONTACT.email}`}
                  className="flex items-start gap-2.5 break-all transition hover:text-white"
                >
                  <FiMail
                    className="mt-0.5 h-4 w-4 shrink-0 text-white/45"
                    aria-hidden="true"
                  />
                  {SITE_CONTACT.email}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <FiMapPin
                  className="mt-0.5 h-4 w-4 shrink-0 text-white/45"
                  aria-hidden="true"
                />
                {SITE_CONTACT.location}
              </li>
              <li className="flex items-start gap-2.5">
                <FiClock
                  className="mt-0.5 h-4 w-4 shrink-0 text-white/45"
                  aria-hidden="true"
                />
                {SITE_CONTACT.hours}
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-white/10 pt-6 text-xs text-white/45 sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} RoktoSetu. Every drop counts.</p>
          <p>Built for donors, volunteers and patients across Bangladesh.</p>
        </div>
      </div>
    </footer>
  );
}
