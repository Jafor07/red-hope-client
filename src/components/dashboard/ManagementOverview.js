"use client";

import { useEffect, useState } from "react";
import { FiRefreshCw } from "react-icons/fi";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import StatsCards from "./StatsCards";

export default function ManagementOverview() {
  const [stats, setStats] = useState(null);
  const [chart, setChart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [range, setRange] = useState("daily");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError("");
      try {
        const [statsResponse, chartResponse] = await Promise.all([
          api("/api/stats"),
          api(`/api/stats/chart?range=${range}`),
        ]);
        if (cancelled) return;
        setStats(statsResponse);
        setChart(chartResponse.data || []);
      } catch (requestError) {
        if (cancelled) return;
        const message = requestError?.message || "Could not load dashboard statistics.";
        setError(message);
        toast.error(message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [range, reloadKey]);

  if (loading) return <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[1,2,3,4].map((n) => <div key={n} className="h-28 animate-pulse rounded-box border border-base-300 bg-base-100" />)}</div>;
  if (error) return <div role="alert" className="rounded-box border border-error/25 bg-base-100 p-5"><p className="font-semibold text-secondary">Could not load management statistics</p><p className="mt-1 text-sm text-base-content/65">{error}</p><button type="button" onClick={() => setReloadKey((value) => value + 1)} className="btn btn-outline btn-sm mt-4 gap-2"><FiRefreshCw /> Try again</button></div>;

  const max = Math.max(1, ...chart.map((item) => item.count));
  const periodTotal = chart.reduce((sum, item) => sum + item.count, 0);

  function formatChartLabel(label) {
    if (range === "daily") {
      const date = new Date(`${label}T00:00:00Z`);
      return Number.isNaN(date.getTime())
        ? label
        : date.toLocaleDateString("en-GB", { day: "2-digit", month: "short", timeZone: "UTC" });
    }
    if (range === "monthly") {
      const [year, month] = String(label).split("-");
      const date = new Date(Number(year), Number(month) - 1, 1);
      return Number.isNaN(date.getTime())
        ? label
        : date.toLocaleDateString("en-GB", { month: "short", year: "2-digit" });
    }
    const match = /^(\d{4})-W(\d{2})$/.exec(String(label));
    return match ? `Week ${match[2]}` : label;
  }

  return (
    <div className="space-y-5">
      <StatsCards stats={stats} />
      <section className="rounded-box border border-base-300 bg-base-100 p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-secondary">Donation request activity</h2>
            <p className="mt-1 text-sm text-base-content/55">{periodTotal} request{periodTotal === 1 ? "" : "s"} in this period</p>
          </div>
          <div className="join" aria-label="Chart range">
            {["daily", "weekly", "monthly"].map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={range === option}
                onClick={() => setRange(option)}
                className={`btn btn-sm join-item ${range === option ? "btn-primary" : "btn-outline"}`}
              >
                {option[0].toUpperCase() + option.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {chart.length === 0 ? (
          <div className="mt-5 rounded-box bg-base-200/50 px-4 py-10 text-center text-sm text-base-content/55">No request activity in this period.</div>
        ) : (
          <div className="mt-6 overflow-x-auto">
            <div className="flex h-52 min-w-[520px] items-end gap-3 border-b border-base-300 pb-2" role="img" aria-label={`Donation requests by ${range} range`}>
              {chart.map((item) => (
                <div key={item.label} className="group flex min-w-12 flex-1 flex-col items-center justify-end gap-2">
                  <span className="rounded-full bg-secondary px-2 py-1 text-[10px] font-bold text-white opacity-0 shadow transition group-hover:opacity-100">
                    {item.count}
                  </span>
                  <div
                    tabIndex={0}
                    title={`${formatChartLabel(item.label)}: ${item.count} request${item.count === 1 ? "" : "s"}`}
                    aria-label={`${formatChartLabel(item.label)}, ${item.count} request${item.count === 1 ? "" : "s"}`}
                    className="w-full max-w-14 cursor-default rounded-t-field bg-gradient-to-t from-primary to-[#E14B66] transition-[height,filter] duration-300 group-hover:brightness-95"
                    style={{ height: `${Math.max(12, (item.count / max) * 168)}px` }}
                  />
                  <span className="whitespace-nowrap text-[10px] text-base-content/45">{formatChartLabel(item.label)}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
