"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { FiSend } from "react-icons/fi";
import { API_URL } from "@/lib/api";
import { CONTACT_LIMITS, validateContactForm } from "@/lib/validation";

const KNOWN_FIELDS = ["name", "email", "message"];

function pickFieldErrors(errors) {
  if (!errors || typeof errors !== "object") return {};
  const picked = {};
  for (const field of KNOWN_FIELDS) {
    if (typeof errors[field] === "string" && errors[field]) {
      picked[field] = errors[field];
    }
  }
  return picked;
}

/**
 * Home page contact form. Sends { name, email, message } to the Express API
 * (POST /api/contacts). The server validates everything again and stores only
 * those three fields.
 */
export default function ContactForm({
  defaultName = "",
  defaultEmail = "",
}) {
  const [values, setValues] = useState({
    name: defaultName,
    email: defaultEmail,
    message: "",
  });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function updateField(field, value) {
    setValues((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
    setFormError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (submitting) return;

    setFormError("");
    const nextErrors = validateContactForm(values);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      toast.error("Please fix the highlighted fields.");
      return;
    }

    setSubmitting(true);
    try {
      let response;
      try {
        response = await fetch(`${API_URL}/api/contacts`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: values.name.trim(),
            email: values.email.trim().toLowerCase(),
            message: values.message.trim(),
          }),
        });
      } catch {
        throw new Error(
          "Could not reach the server. Please check your connection and try again.",
        );
      }

      const json = await response.json().catch(() => ({}));

      if (!response.ok) {
        const fieldErrors = pickFieldErrors(json.errors);
        if (Object.keys(fieldErrors).length > 0) {
          setErrors(fieldErrors);
        }
        const message =
          json.message || "Could not send your message. Please try again.";
        setFormError(message);
        toast.error(message);
        return;
      }

      toast.success(json.message || "Thanks! Your message has been sent.");
      setValues({ name: defaultName, email: defaultEmail, message: "" });
      setErrors({});
    } catch (error) {
      const message =
        error?.message || "Could not send your message. Please try again.";
      setFormError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  }

  const messageLength = values.message.length;

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {formError && (
        <div role="alert" className="alert alert-error text-sm">
          <span>{formError}</span>
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="contact-name"
            className="mb-1.5 block text-sm font-semibold text-secondary"
          >
            Your name
          </label>
          <input
            id="contact-name"
            name="name"
            type="text"
            autoComplete="name"
            value={values.name}
            onChange={(event) => updateField("name", event.target.value)}
            className={`input w-full ${errors.name ? "input-error" : ""}`}
            placeholder="e.g. Ayesha Rahman"
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "contact-name-error" : undefined}
            disabled={submitting}
          />
          {errors.name && (
            <p
              id="contact-name-error"
              className="mt-1 text-xs font-medium text-error"
            >
              {errors.name}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="contact-email"
            className="mb-1.5 block text-sm font-semibold text-secondary"
          >
            Email address
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            autoComplete="email"
            value={values.email}
            onChange={(event) => updateField("email", event.target.value)}
            className={`input w-full ${errors.email ? "input-error" : ""}`}
            placeholder="you@example.com"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "contact-email-error" : undefined}
            disabled={submitting}
          />
          {errors.email && (
            <p
              id="contact-email-error"
              className="mt-1 text-xs font-medium text-error"
            >
              {errors.email}
            </p>
          )}
        </div>
      </div>

      <div>
        <div className="mb-1.5 flex items-baseline justify-between gap-3">
          <label
            htmlFor="contact-message"
            className="block text-sm font-semibold text-secondary"
          >
            Message
          </label>
          <span
            className={`text-xs ${
              messageLength > CONTACT_LIMITS.messageMax
                ? "font-semibold text-error"
                : "text-base-content/50"
            }`}
          >
            {messageLength}/{CONTACT_LIMITS.messageMax}
          </span>
        </div>
        <textarea
          id="contact-message"
          name="message"
          rows={5}
          value={values.message}
          onChange={(event) => updateField("message", event.target.value)}
          className={`textarea min-h-32 w-full leading-6 ${
            errors.message ? "textarea-error" : ""
          }`}
          placeholder="Tell us how we can help — at least 10 characters."
          aria-invalid={Boolean(errors.message)}
          aria-describedby={
            errors.message ? "contact-message-error" : undefined
          }
          disabled={submitting}
        />
        {errors.message && (
          <p
            id="contact-message-error"
            className="mt-1 text-xs font-medium text-error"
          >
            {errors.message}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs leading-5 text-base-content/55">
          We only use your details to reply to this message.
        </p>
        <button
          type="submit"
          disabled={submitting}
          className="btn btn-primary w-full gap-2 sm:w-auto sm:min-w-44"
        >
          {submitting ? (
            <span
              className="loading loading-spinner loading-sm"
              aria-hidden="true"
            />
          ) : (
            <FiSend className="h-4 w-4" aria-hidden="true" />
          )}
          {submitting ? "Sending..." : "Send message"}
        </button>
      </div>
    </form>
  );
}
