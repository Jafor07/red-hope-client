import { FiCheckCircle, FiCreditCard, FiFileText, FiUsers } from "react-icons/fi";

export default function StatsCards({ stats }) {
  const cards = [
    { label: "Donors", value: stats?.totalDonors ?? 0, icon: FiUsers, tone: "text-primary bg-primary/10" },
    { label: "Total funding", value: `${stats?.totalFunding ?? 0} BDT`, icon: FiCreditCard, tone: "text-accent bg-accent/10" },
    { label: "All requests", value: stats?.totalRequests ?? 0, icon: FiFileText, tone: "text-secondary bg-secondary/10" },
    { label: "Done requests", value: stats?.doneRequests ?? 0, icon: FiCheckCircle, tone: "text-success bg-success/10" },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map(({ label, value, icon: Icon, tone }) => (
        <article key={label} className="rounded-box border border-base-300 bg-base-100 p-5 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-base-content/45">{label}</p>
              <p className="mt-2 font-display text-3xl font-bold text-secondary">{value}</p>
            </div>
            <span className={`flex h-11 w-11 items-center justify-center rounded-full ${tone}`}>
              <Icon className="h-5 w-5" aria-hidden="true" />
            </span>
          </div>
        </article>
      ))}
    </div>
  );
}
