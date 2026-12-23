"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { FiAlertCircle, FiCheckCircle, FiRefreshCw } from "react-icons/fi";
import { api } from "@/lib/api";

export default function FundingSuccessView({ sessionId }) {
  const [state, setState] = useState("loading");
  const [funding, setFunding] = useState(null);
  const [error, setError] = useState("");

  async function verify(reload = false) {
    if (!sessionId) {
      setError("No Stripe Checkout session id was provided.");
      setState("error");
      return;
    }
    if (!reload) setState("loading");
    setError("");
    try {
      const response = await api("/api/fundings/verify", {
        method: "POST",
        body: { sessionId },
      });
      setFunding(response.funding);
      setState("ready");
      toast.success("Payment verified successfully.");
    } catch (requestError) {
      const message = requestError?.message || "Could not verify this payment.";
      setError(message);
      setState("error");
      toast.error(message);
    }
  }

  useEffect(() => {
    let cancelled = false;

    (async () => {
      if (!sessionId) {
        if (!cancelled) {
          setError("No Stripe Checkout session id was provided.");
          setState("error");
        }
        return;
      }

      try {
        const response = await api("/api/fundings/verify", {
          method: "POST",
          body: { sessionId },
        });
        if (cancelled) return;
        setFunding(response.funding);
        setState("ready");
        toast.success("Payment verified successfully.");
      } catch (requestError) {
        if (cancelled) return;
        const message = requestError?.message || "Could not verify this payment.";
        setError(message);
        setState("error");
        toast.error(message);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [sessionId]);

  return (
    <section className="mx-auto max-w-2xl rounded-box border border-base-300 bg-base-100 p-6 text-center shadow-sm sm:p-8">
      {state === "loading" && <><span className="loading loading-spinner loading-lg text-primary" aria-hidden="true" /><h1 className="mt-5 font-display text-2xl font-bold text-secondary">Verifying your payment...</h1><p className="mt-2 text-sm text-base-content/55">Please wait while RoktoSetu confirms the Stripe Checkout session.</p></>}
      {state === "error" && <><span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-error/10 text-error"><FiAlertCircle className="h-6 w-6" aria-hidden="true" /></span><h1 className="mt-5 font-display text-2xl font-bold text-secondary">Payment not verified</h1><p role="alert" className="mt-2 text-sm leading-6 text-base-content/65">{error}</p><div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row"><button type="button" onClick={() => verify(true)} className="btn btn-outline gap-2"><FiRefreshCw /> Try again</button><Link href="/funding" className="btn btn-primary">Back to funding</Link></div></>}
      {state === "ready" && <><span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-success/10 text-success"><FiCheckCircle className="h-7 w-7" aria-hidden="true" /></span><p className="mt-5 text-xs font-semibold uppercase tracking-[0.14em] text-success">Payment successful</p><h1 className="mt-2 font-display text-2xl font-bold text-secondary">Thank you for supporting RoktoSetu</h1><p className="mt-3 text-sm text-base-content/65">{funding?.amount} BDT has been verified and saved to your funding history.</p><Link href="/funding" className="btn btn-primary mt-6">View funding history</Link></>}
    </section>
  );
}
