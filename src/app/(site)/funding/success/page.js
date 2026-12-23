import FundingSuccessView from "@/components/site/FundingSuccessView";
import { requireUser } from "@/lib/session";

export const metadata = { title: "Payment result" };

export default async function FundingSuccessPage({ searchParams }) {
  await requireUser({ next: "/funding/success" });
  const params = await searchParams;
  const sessionId = typeof params?.session_id === "string" ? params.session_id : "";

  return (
    <main className="flex-1">
      <section className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <FundingSuccessView sessionId={sessionId} />
      </section>
    </main>
  );
}
