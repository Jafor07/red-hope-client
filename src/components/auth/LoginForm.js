"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { FiEye, FiEyeOff } from "react-icons/fi";
import { authClient } from "@/lib/auth-client";
import { getSafeNextPath } from "@/lib/redirect";
import { validateLoginForm } from "@/lib/validation";

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const requestedNext = searchParams.get("next");
  const nextPath = getSafeNextPath(requestedNext);
  const willContinue = nextPath !== "/dashboard";

  const [values, setValues] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  function updateField(field, value) {
    setValues((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
    setFormError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (submitting) return;

    setFormError("");
    const nextErrors = validateLoginForm(values);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      toast.error("Please fix the highlighted fields.");
      return;
    }

    setSubmitting(true);
    try {
      const { error } = await authClient.signIn.email({
        email: values.email.trim().toLowerCase(),
        password: values.password,
      });

      if (error) {
        const message =
          error.message || "Invalid email or password. Please try again.";
        setFormError(message);
        toast.error(message);
        return;
      }

      toast.success("Welcome back!");
      // Refresh server components so the new session is picked up everywhere.
      router.push(nextPath);
      router.refresh();
    } catch {
      const message = "Could not log you in. Please try again.";
      setFormError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {willContinue && !formError && (
        <div className="alert alert-info text-sm">
          <span>Please log in to continue to the page you requested.</span>
        </div>
      )}

      {formError && (
        <div role="alert" className="alert alert-error text-sm">
          <span>{formError}</span>
        </div>
      )}

      <div>
        <label
          htmlFor="login-email"
          className="mb-1.5 block text-sm font-semibold text-secondary"
        >
          Email
        </label>
        <input
          id="login-email"
          name="email"
          type="email"
          autoComplete="email"
          value={values.email}
          onChange={(event) => updateField("email", event.target.value)}
          className={`input w-full ${errors.email ? "input-error" : ""}`}
          placeholder="you@example.com"
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? "login-email-error" : undefined}
          disabled={submitting}
          autoFocus
        />
        {errors.email && (
          <p
            id="login-email-error"
            className="mt-1 text-xs font-medium text-error"
          >
            {errors.email}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="login-password"
          className="mb-1.5 block text-sm font-semibold text-secondary"
        >
          Password
        </label>
        <div className="relative">
          <input
            id="login-password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            value={values.password}
            onChange={(event) => updateField("password", event.target.value)}
            className={`input w-full pr-10 ${
              errors.password ? "input-error" : ""
            }`}
            placeholder="Enter your password"
            aria-invalid={Boolean(errors.password)}
            aria-describedby={
              errors.password ? "login-password-error" : undefined
            }
            disabled={submitting}
          />
          <button
            type="button"
            onClick={() => setShowPassword((visible) => !visible)}
            className="btn btn-ghost btn-xs absolute right-1 top-1/2 -translate-y-1/2"
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? <FiEyeOff /> : <FiEye />}
          </button>
        </div>
        {errors.password && (
          <p
            id="login-password-error"
            className="mt-1 text-xs font-medium text-error"
          >
            {errors.password}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="btn btn-primary w-full gap-2"
      >
        {submitting && (
          <span className="loading loading-spinner loading-sm" aria-hidden="true" />
        )}
        {submitting ? "Logging in..." : "Log in"}
      </button>

      <p className="text-center text-sm text-base-content/65">
        New to RoktoSetu?{" "}
        <Link
          href={
            willContinue
              ? `/register?next=${encodeURIComponent(nextPath)}`
              : "/register"
          }
          className="link link-primary font-semibold"
        >
          Create a donor account
        </Link>
      </p>
    </form>
  );
}
