import FundingView from "@/components/site/FundingView";
import { requireUser } from "@/lib/session";

export const metadata = { title: "Funding" };

export default async function FundingPage() {
  const user = await requireUser({ next: "/funding" });

  return (
    <main className="flex-1">
      <section className="border-b border-base-300 bg-secondary text-white">
        <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/65">Support blood donation</p>
          <h1 className="mt-2 max-w-2xl font-display text-3xl font-bold sm:text-4xl">Fund another tomorrow</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-white/70 sm:text-base">Make a secure test-mode contribution through Stripe and keep a verified record in your funding history.</p>
        </div>
      </section>
      <section className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <FundingView user={{ name: user.name }} />
      </section>
    </main>
  );
}
