"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FiAlertCircle, FiCreditCard, FiRefreshCw } from "react-icons/fi";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/format";

export default function FundingView({ user }) {
  const [fundings, setFundings] = useState([]);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");
  const [amount, setAmount] = useState(500);
  const [busy, setBusy] = useState(false);

  async function load() {
    setStatus("loading");
    setError("");
    try {
      const response = await api("/api/fundings");
      setFundings(Array.isArray(response.data) ? response.data : []);
      setStatus("ready");
    } catch (requestError) {
      const message = requestError?.message || "Could not load funding history.";
      setError(message);
      setStatus("error");
      toast.error(message);
    }
  }

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const response = await api("/api/fundings");
        if (cancelled) return;
        setFundings(Array.isArray(response.data) ? response.data : []);
        setStatus("ready");
      } catch (requestError) {
        if (cancelled) return;
        const message = requestError?.message || "Could not load funding history.";
        setError(message);
        setStatus("error");
        toast.error(message);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  async function giveFund(event) {
    event.preventDefault();
    if (!Number.isInteger(Number(amount)) || Number(amount) < 100 || Number(amount) > 100000) {
      toast.error("Amount must be an integer from 100 to 100000 BDT.");
      return;
    }

    setBusy(true);
    try {
      const response = await api("/api/fundings/checkout", {
        method: "POST",
        body: { amount: Number(amount) },
      });
      toast.success("Opening secure Stripe Checkout...");
      window.location.assign(response.url);
    } catch (requestError) {
      toast.error(requestError?.message || "Could not start Stripe Checkout.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <form onSubmit={giveFund} className="flex flex-col gap-4 rounded-box border border-base-300 bg-base-100 p-5 shadow-sm sm:flex-row sm:items-end sm:justify-between sm:p-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent">Support the mission</p>
          <h2 className="mt-1 font-display text-xl font-bold text-secondary">Give a fund</h2>
          <p className="mt-1 text-sm text-base-content/55">Signed in as {user.name}</p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
          <label className="form-control">
            <span className="mb-1 text-xs font-semibold text-base-content/55">Amount (BDT)</span>
            <input type="number" min="100" max="100000" step="1" value={amount} onChange={(event) => setAmount(event.target.value)} className="input input-bordered w-full sm:w-40" required />
          </label>
          <button type="submit" disabled={busy} className="btn btn-primary gap-2">
            {busy ? <span className="loading loading-spinner loading-sm" aria-hidden="true" /> : <FiCreditCard aria-hidden="true" />}
            Give fund
          </button>
        </div>
      </form>

      {status === "loading" && <div className="h-64 animate-pulse rounded-box border border-base-300 bg-base-100" aria-label="Loading funding history" />}

      {status === "error" && (
        <div role="alert" className="rounded-box border border-error/25 bg-base-100 p-5">
          <div className="flex items-start gap-3"><FiAlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-error" /><div><h2 className="font-semibold text-secondary">Could not load funding history</h2><p className="mt-1 text-sm text-base-content/65">{error}</p></div></div>
          <button type="button" onClick={load} className="btn btn-outline btn-sm mt-4 gap-2"><FiRefreshCw /> Try again</button>
        </div>
      )}

      {status === "ready" && (
        <section className="rounded-box border border-base-300 bg-base-100 p-5 shadow-sm sm:p-6">
          <h2 className="font-display text-lg font-bold text-secondary">Community funding history</h2>
          {fundings.length === 0 ? (
            <div className="mt-4 rounded-box border border-dashed border-base-300 px-6 py-12 text-center"><p className="font-semibold text-secondary">No verified contributions yet</p><p className="mt-1 text-sm text-base-content/55">Successful Stripe payments from all users will appear here.</p></div>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="table table-sm min-w-[620px]">
                <caption className="sr-only">Your verified funding history</caption>
                <thead><tr className="border-base-300 text-[11px] uppercase tracking-[0.08em] text-base-content/50"><th>Name</th><th>Amount</th><th>Date</th><th>Status</th></tr></thead>
                <tbody>{fundings.map((funding) => <tr key={funding.id} className="border-base-300"><td className="font-semibold text-secondary">{funding.userName}</td><td className="font-semibold text-primary">{funding.amount} BDT</td><td className="text-secondary">{formatDate(funding.createdAt)}</td><td><span className="badge badge-success badge-sm">Paid</span></td></tr>)}</tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
