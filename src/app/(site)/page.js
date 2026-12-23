import Link from "next/link";
import {
  FiAlertCircle,
  FiCheck,
  FiClock,
  FiMail,
  FiMapPin,
  FiPhone,
  FiSearch,
  FiUserPlus,
} from "react-icons/fi";
import CompatibilityChecker from "@/components/site/CompatibilityChecker";
import ContactForm from "@/components/site/ContactForm";
import HeroVisual from "@/components/site/HeroVisual";
import Reveal from "@/components/site/Reveal";
import { getCurrentUser } from "@/lib/session";
import { SITE_CONTACT } from "@/lib/site";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata = {
  title: { absolute: "RoktoSetu - Blood Donation Platform" },
  description:
    "RoktoSetu connects patients in need with active blood donors across Bangladesh. Search donors by blood group, district and upazila, or join as a donor today.",
};

const highlights = ["Free to join", "All 8 blood groups", "64 districts covered"];

const steps = [
  {
    title: "Post what's needed",
    text: "Share the hospital, date, time and blood group so donors nearby know exactly how they can help.",
  },
  {
    title: "A donor accepts",
    text: "Active donors in your area see pending requests and accept the one they can fulfil. Each request is taken by one donor only.",
  },
  {
    title: "Donate at the hospital",
    text: "Meet the patient's family, complete the hospital's cross-match and give the gift of life.",
  },
];

const contactCards = [
  {
    icon: FiPhone,
    label: "Call us",
    value: SITE_CONTACT.phoneDisplay,
    href: SITE_CONTACT.phoneHref,
  },
  {
    icon: FiMail,
    label: "Email",
    value: SITE_CONTACT.email,
    href: `mailto:${SITE_CONTACT.email}`,
  },
  {
    icon: FiMapPin,
    label: "Based in",
    value: SITE_CONTACT.location,
  },
  {
    icon: FiClock,
    label: "Platform",
    value: SITE_CONTACT.hours,
  },
];

export default async function HomePage() {
  const user = await getCurrentUser();

  return (
    <main className="flex-1">
      {/* Banner / hero */}
      <section className="relative isolate overflow-hidden bg-[linear-gradient(135deg,#14213D_0%,#1A2A4F_58%,#4A1424_100%)] text-white">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute -left-28 top-12 h-72 w-72 rounded-full border border-white/[0.07] bg-primary/[0.08] blur-[1px]" />
          <div className="absolute right-[8%] top-[-10rem] h-[28rem] w-[28rem] rounded-full bg-primary/[0.12] blur-3xl" />
          <div className="absolute bottom-10 left-[44%] h-20 w-20 rounded-full border border-white/[0.06] bg-[#C83B57]/10" />
        </div>
        <div className="relative mx-auto grid w-full max-w-7xl items-center gap-12 px-4 py-14 sm:px-6 sm:py-16 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12 lg:px-8 lg:py-24">
          <Reveal immediate>
            <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/80">
              <span
                className="h-1.5 w-1.5 rounded-full bg-[#5eead4]"
                aria-hidden="true"
              />
              Blood bridge across Bangladesh
            </p>

            <h1 className="mt-5 max-w-xl text-balance font-display text-4xl font-bold leading-[1.08] sm:text-5xl lg:text-[3.6rem]">
              Give someone another{" "}
              <span className="text-[#f7a8b5]">tomorrow.</span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-7 text-white/70 sm:text-lg sm:leading-8">
              RoktoSetu links patients in need with active blood donors by
              blood group, district and upazila - so help is never more than a
              few streets away.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/register"
                className="btn btn-primary btn-lg gap-2 shadow-none"
              >
                <FiUserPlus className="h-5 w-5" aria-hidden="true" />
                Join as a donor
              </Link>
              <Link
                href="/search"
                className="btn btn-lg gap-2 border-white/25 bg-white/5 text-white hover:border-white/40 hover:bg-white/10"
              >
                <FiSearch className="h-5 w-5" aria-hidden="true" />
                Search Donors
              </Link>
            </div>

            <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/70">
              {highlights.map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <FiCheck
                    className="h-4 w-4 shrink-0 text-[#5eead4]"
                    aria-hidden="true"
                  />
                  {item}
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={0.12} immediate>
            <HeroVisual />
          </Reveal>
        </div>
      </section>

      {/* How it works */}
      <section
        aria-labelledby="how-it-works-heading"
        className="border-b border-base-300 bg-base-100"
      >
        <Reveal className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-14">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">
            How RoktoSetu works
          </p>
          <h2
            id="how-it-works-heading"
            className="mt-2 max-w-xl text-balance font-display text-2xl font-bold text-secondary sm:text-3xl"
          >
            Three steps from request to donation
          </h2>

          <ol className="mt-8 grid gap-5 md:grid-cols-3">
            {steps.map((step, index) => (
              <li
                key={step.title}
                className="flex gap-4 rounded-box border border-base-300 bg-base-100 p-5 sm:p-6"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-secondary font-display text-sm font-bold text-white">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3 className="font-display text-lg font-bold text-secondary">
                    {step.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-6 text-base-content/65">
                    {step.text}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </Reveal>
      </section>

      {/* Featured section: compatibility checker */}
      <section
        id="compatibility"
        aria-labelledby="compatibility-heading"
        className="scroll-mt-24"
      >
        <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <Reveal className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">
              Featured · Compatibility checker
            </p>
            <h2
              id="compatibility-heading"
              className="mt-2 text-balance font-display text-3xl font-bold text-secondary sm:text-4xl"
            >
              Can your blood help someone today?
            </h2>
            <p className="mt-3 text-base leading-7 text-base-content/65">
              Choose your blood group to see who can donate to you and who can
              receive your red cells. It takes a second - and it might be the
              most useful thing you check today.
            </p>
          </Reveal>

          <Reveal delay={0.08} className="mt-8">
            <CompatibilityChecker />
          </Reveal>
        </div>
      </section>

      {/* Contact us */}
      <section
        id="contact"
        aria-labelledby="contact-heading"
        className="scroll-mt-24 border-t border-base-300 bg-base-100"
      >
        <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14 lg:px-8 lg:py-20">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">
              Contact us
            </p>
            <h2
              id="contact-heading"
              className="mt-2 text-balance font-display text-3xl font-bold text-secondary sm:text-4xl"
            >
              We&apos;d love to hear from you.
            </h2>
            <p className="mt-3 text-base leading-7 text-base-content/65">
              Questions about donating, an idea for a blood drive, or feedback
              about the platform? Send a message to the RoktoSetu team.
            </p>

            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              {contactCards.map(({ icon: Icon, label, value, href }) => {
                const content = (
                  <>
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-base-content/50">
                        {label}
                      </span>
                      <span className="mt-0.5 block break-words text-sm font-semibold text-secondary">
                        {value}
                      </span>
                    </span>
                  </>
                );

                return href ? (
                  <a
                    key={label}
                    href={href}
                    className="flex items-center gap-3 rounded-box border border-base-300 bg-base-100 p-4 transition hover:border-primary/40 hover:bg-base-200/50"
                  >
                    {content}
                  </a>
                ) : (
                  <div
                    key={label}
                    className="flex items-center gap-3 rounded-box border border-base-300 bg-base-100 p-4"
                  >
                    {content}
                  </div>
                );
              })}
            </div>

            <div className="mt-5 flex items-start gap-3 rounded-box border border-warning/30 bg-warning/5 p-4 text-sm leading-6 text-base-content/75">
              <FiAlertCircle
                className="mt-0.5 h-5 w-5 shrink-0 text-warning"
                aria-hidden="true"
              />
              <p>
                <span className="font-semibold text-secondary">
                  In a medical emergency
                </span>
                , don&apos;t wait for a reply. Call{" "}
                <a href="tel:999" className="link font-semibold text-primary">
                  999
                </a>{" "}
                or go to the nearest hospital.
              </p>
            </div>
          </div>

          <div className="rounded-box border border-base-300 bg-base-100 p-5 shadow-sm sm:p-8">
            <div className="mb-6">
              <h3 className="font-display text-xl font-bold text-secondary">
                Send a message
              </h3>
              <p className="mt-1 text-sm leading-6 text-base-content/60">
                Use this form for general questions and feedback. Fields below
                are checked before sending.
              </p>
            </div>
            <ContactForm
              defaultName={user?.name ?? ""}
              defaultEmail={user?.email ?? ""}
            />
          </div>
        </div>
      </section>
    </main>
  );
}
