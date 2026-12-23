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
  return (
    <div className="space-y-5">
      <StatsCards stats={stats} />
      <section className="rounded-box border border-base-300 bg-base-100 p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-display text-lg font-bold text-secondary">Donation request activity</h2><p className="mt-1 text-sm text-base-content/55">Requests created over time</p></div><select value={range} onChange={(event) => setRange(event.target.value)} className="select select-bordered select-sm"><option value="daily">Daily</option><option value="weekly">Weekly</option><option value="monthly">Monthly</option></select></div>
        {chart.length === 0 ? <div className="mt-5 rounded-box bg-base-200/50 px-4 py-10 text-center text-sm text-base-content/55">No request activity in this period.</div> : <div className="mt-6 flex h-44 items-end gap-2 overflow-x-auto border-b border-base-300 pb-2">{chart.map((item) => <div key={item.label} className="flex min-w-12 flex-1 flex-col items-center justify-end gap-2"><div title={`${item.label}: ${item.count} request(s)`} className="w-full max-w-12 rounded-t-field bg-primary" style={{ height: `${Math.max(8, (item.count / max) * 144)}px` }} /><span className="whitespace-nowrap text-[10px] text-base-content/45">{item.label}</span></div>)}</div>}
      </section>
    </div>
  );
}
