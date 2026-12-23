import PublicRequestsView from "@/components/site/PublicRequestsView";

export const metadata = {
  title: "Donation Requests",
  description: "View pending blood donation requests across Bangladesh.",
};

export default function DonationRequestsPage() {
  return (
    <main className="flex-1">
      <section className="border-b border-base-300 bg-secondary text-white">
        <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/65">
            Pending blood requests
          </p>
          <h1 className="mt-2 max-w-2xl font-display text-3xl font-bold sm:text-4xl">
            Find someone who needs your blood today.
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-white/70 sm:text-base">
            These requests are waiting for an active donor. Open a request to see its hospital, address and full details.
          </p>
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <PublicRequestsView />
      </section>
    </main>
  );
}
