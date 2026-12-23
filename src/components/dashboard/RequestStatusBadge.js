import { REQUEST_STATUS_LABELS } from "@/lib/constants";

/**
 * Status badge for donation requests:
 * pending amber, in progress blue, done green, canceled grey.
 */
const TONES = {
  pending: "border-amber-200 bg-amber-50 text-amber-800",
  inprogress: "border-blue-200 bg-blue-50 text-blue-700",
  done: "border-emerald-200 bg-emerald-50 text-emerald-800",
  canceled: "border-slate-300 bg-slate-100 text-slate-700",
};

const DOTS = {
  pending: "bg-amber-500",
  inprogress: "bg-blue-500",
  done: "bg-emerald-500",
  canceled: "bg-slate-400",
};

export default function RequestStatusBadge({ status, className = "" }) {
  const label = REQUEST_STATUS_LABELS[status] || status || "Unknown";
  const tone =
    TONES[status] || "border-base-300 bg-base-200 text-base-content/70";
  const dot = DOTS[status] || "bg-base-content/40";

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-semibold ${tone} ${className}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dot}`} aria-hidden="true" />
      {label}
    </span>
  );
}
