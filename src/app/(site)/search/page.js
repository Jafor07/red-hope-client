import DonorSearchView from "@/components/site/DonorSearchView";

export const metadata = {
  title: "Find Blood Donors",
  description: "Search active RoktoSetu blood donors by blood group, district and upazila.",
};

export default function SearchPage() {
  return (
    <main className="flex-1">
      <section className="border-b border-base-300 bg-secondary text-white">
        <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/65">Find a compatible donor</p>
          <h1 className="mt-2 max-w-2xl font-display text-3xl font-bold sm:text-4xl">Search active blood donors</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-white/70 sm:text-base">Choose a blood group and location, then search the active donor community.</p>
        </div>
      </section>
      <section className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <DonorSearchView />
      </section>
    </main>
  );
}
