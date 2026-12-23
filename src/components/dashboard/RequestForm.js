"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  FiAlertCircle,
  FiCalendar,
  FiFileText,
  FiLock,
  FiMapPin,
  FiSend,
  FiUser,
  FiX,
} from "react-icons/fi";
import BloodBadge from "@/components/site/BloodBadge";
import { api } from "@/lib/api";
import { BLOOD_GROUPS, REQUEST_LIMITS } from "@/lib/constants";
import { todayInDhaka } from "@/lib/format";
import { districts, getUpazilasByDistrictName } from "@/lib/locations";
import { validateRequestForm } from "@/lib/validation";

// Keeps read-only fields readable instead of washing them out.
const READ_ONLY_FIELD =
  "disabled:cursor-not-allowed disabled:border-base-300 disabled:bg-base-200 disabled:text-secondary disabled:opacity-100";

const FIELD_IDS = {
  recipientName: "request-recipient-name",
  recipientDistrict: "request-recipient-district",
  recipientUpazila: "request-recipient-upazila",
  hospitalName: "request-hospital-name",
  address: "request-address",
  bloodGroup: "request-blood-group",
  donationDate: "request-donation-date",
  donationTime: "request-donation-time",
  message: "request-message",
};

function toFormValues(source) {
  return {
    recipientName: source?.recipientName || "",
    recipientDistrict: source?.recipientDistrict || "",
    recipientUpazila: source?.recipientUpazila || "",
    hospitalName: source?.hospitalName || "",
    address: source?.address || "",
    bloodGroup: source?.bloodGroup || "",
    donationDate: source?.donationDate || "",
    donationTime: source?.donationTime || "",
    message: source?.message || "",
  };
}

function FieldError({ id, message }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1 text-xs font-medium text-error">
      {message}
    </p>
  );
}

function SectionTitle({ id, icon: Icon, title, hint }) {
  return (
    <div className="flex items-start gap-3">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-field bg-primary/10 text-primary">
        <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
      </span>
      <div>
        <h3
          id={id}
          className="font-display text-base font-bold text-secondary"
        >
          {title}
        </h3>
        {hint && (
          <p className="mt-0.5 text-xs leading-5 text-base-content/60">
            {hint}
          </p>
        )}
      </div>
    </div>
  );
}

/**
 * Create / edit donation request form. The read-only requester fields come
 * from the server (the signed-in account on create, the request's owner on
 * edit) and are never submitted. The body sent to the API contains only the
 * nine form fields: status, requester and donor fields are set by the server.
 */
export default function RequestForm({
  mode = "create",
  request = null,
  requester = { name: "", email: "" },
  cancelHref = "/dashboard/my-donation-requests",
  cancelLabel = "Cancel",
  redirectTo = "/dashboard/my-donation-requests",
}) {
  const router = useRouter();
  const [values, setValues] = useState(() => toFormValues(request));
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [today] = useState(() => todayInDhaka());

  const formRef = useRef(null);
  const isEdit = mode === "edit";

  const upazilas = useMemo(
    () => getUpazilasByDistrictName(values.recipientDistrict),
    [values.recipientDistrict],
  );

  const requesterName = requester?.name || request?.requesterName || "";
  const requesterEmail = requester?.email || request?.requesterEmail || "";

  function updateField(field, value) {
    setValues((prev) => {
      if (field === "recipientDistrict") {
        return { ...prev, recipientDistrict: value, recipientUpazila: "" };
      }
      return { ...prev, [field]: value };
    });
    setErrors((prev) => ({
      ...prev,
      [field]: undefined,
      ...(field === "recipientDistrict"
        ? { recipientUpazila: undefined }
        : {}),
    }));
    setFormError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (saving) return;

    const nextErrors = validateRequestForm(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setFormError("Please fix the highlighted fields.");
      toast.error("Please fix the highlighted fields.");
      const firstField = Object.keys(FIELD_IDS).find(
        (field) => nextErrors[field],
      );
      if (firstField) {
        document.getElementById(FIELD_IDS[firstField])?.focus();
      }
      return;
    }

    setFormError("");
    setSaving(true);

    const body = {
      recipientName: values.recipientName.trim(),
      recipientDistrict: values.recipientDistrict,
      recipientUpazila: values.recipientUpazila,
      hospitalName: values.hospitalName.trim(),
      address: values.address.trim(),
      bloodGroup: values.bloodGroup,
      donationDate: values.donationDate,
      donationTime: values.donationTime,
      message: values.message.trim(),
    };

    try {
      if (isEdit) {
        await api(`/api/donation-requests/${request.id}`, {
          method: "PATCH",
          body,
        });
        toast.success("Donation request updated");
      } else {
        await api("/api/donation-requests", { method: "POST", body });
        toast.success("Donation request created");
      }

      router.push(redirectTo);
      router.refresh();
    } catch (error) {
      const message =
        error?.message ||
        `Could not ${isEdit ? "update" : "create"} the donation request. Please try again.`;

      // Show per-field messages returned by the API next to the inputs.
      if (error?.errors && typeof error.errors === "object") {
        const serverErrors = {};
        for (const field of Object.keys(FIELD_IDS)) {
          if (error.errors[field]) serverErrors[field] = error.errors[field];
        }
        if (Object.keys(serverErrors).length > 0) {
          setErrors(serverErrors);
          const firstField = Object.keys(FIELD_IDS).find(
            (field) => serverErrors[field],
          );
          if (firstField) {
            document.getElementById(FIELD_IDS[firstField])?.focus();
          }
        }
      }

      setFormError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      noValidate
      className="rounded-box border border-base-300 bg-base-100 shadow-sm"
    >
      {/* Form header */}
      <div className="border-b border-base-300 p-5 sm:p-6">
        <h2 className="font-display text-lg font-bold text-secondary sm:text-xl">
          {isEdit ? "Request details" : "New donation request"}
        </h2>
        <p className="mt-1 max-w-2xl text-sm leading-6 text-base-content/60">
          {isEdit
            ? "Change the fields you want to update, then save. The status and donor information stay the same."
            : "Tell donors who needs blood, where and when. Every new request starts with the status pending."}
        </p>
      </div>

      <div className="space-y-7 p-5 sm:p-6">
        {formError && (
          <div role="alert" className="alert alert-error text-sm">
            <FiAlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{formError}</span>
          </div>
        )}

        {/* Requester: read-only, from the server */}
        <section aria-labelledby="request-requester-heading">
          <SectionTitle
            id="request-requester-heading"
            icon={FiUser}
            title="Requester"
            hint="These come from the account that posted the request and can't be changed."
          />
          <div className="mt-4 grid gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="request-requester-name"
                className="mb-1.5 block text-sm font-semibold text-secondary"
              >
                Requester name
              </label>
              <div className="relative">
                <input
                  id="request-requester-name"
                  name="requesterName"
                  type="text"
                  value={requesterName}
                  disabled
                  readOnly
                  className={`input w-full pr-10 ${READ_ONLY_FIELD}`}
                />
                <FiLock
                  className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-base-content/40"
                  aria-hidden="true"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="request-requester-email"
                className="mb-1.5 block text-sm font-semibold text-secondary"
              >
                Requester email
              </label>
              <div className="relative">
                <input
                  id="request-requester-email"
                  name="requesterEmail"
                  type="email"
                  value={requesterEmail}
                  disabled
                  readOnly
                  className={`input w-full pr-10 ${READ_ONLY_FIELD}`}
                />
                <FiLock
                  className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-base-content/40"
                  aria-hidden="true"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Recipient and hospital */}
        <section
          aria-labelledby="request-recipient-heading"
          className="border-t border-base-300 pt-7"
        >
          <SectionTitle
            id="request-recipient-heading"
            icon={FiMapPin}
            title="Recipient and hospital"
            hint="Who needs blood, which group, and where the donor should go."
          />

          <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <div className="sm:col-span-2">
              <label
                htmlFor={FIELD_IDS.recipientName}
                className="mb-1.5 block text-sm font-semibold text-secondary"
              >
                Recipient name
              </label>
              <input
                id={FIELD_IDS.recipientName}
                name="recipientName"
                type="text"
                autoComplete="off"
                value={values.recipientName}
                onChange={(event) =>
                  updateField("recipientName", event.target.value)
                }
                disabled={saving}
                placeholder="e.g. Rahim Uddin"
                className={`input w-full ${
                  errors.recipientName ? "input-error" : ""
                }`}
                aria-invalid={Boolean(errors.recipientName)}
                aria-describedby={
                  errors.recipientName
                    ? "request-recipient-name-error"
                    : undefined
                }
              />
              <FieldError
                id="request-recipient-name-error"
                message={errors.recipientName}
              />
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label
                  htmlFor={FIELD_IDS.bloodGroup}
                  className="block text-sm font-semibold text-secondary"
                >
                  Blood group needed
                </label>
                {values.bloodGroup && (
                  <BloodBadge group={values.bloodGroup} size="sm" />
                )}
              </div>
              <select
                id={FIELD_IDS.bloodGroup}
                name="bloodGroup"
                value={values.bloodGroup}
                onChange={(event) =>
                  updateField("bloodGroup", event.target.value)
                }
                disabled={saving}
                className={`select w-full ${
                  errors.bloodGroup ? "select-error" : ""
                }`}
                aria-invalid={Boolean(errors.bloodGroup)}
                aria-describedby={
                  errors.bloodGroup
                    ? "request-blood-group-error"
                    : undefined
                }
              >
                <option value="">Select blood group</option>
                {BLOOD_GROUPS.map((group) => (
                  <option key={group} value={group}>
                    {group}
                  </option>
                ))}
              </select>
              <FieldError
                id="request-blood-group-error"
                message={errors.bloodGroup}
              />
            </div>

            <div>
              <label
                htmlFor={FIELD_IDS.recipientDistrict}
                className="mb-1.5 block text-sm font-semibold text-secondary"
              >
                Recipient district
              </label>
              <select
                id={FIELD_IDS.recipientDistrict}
                name="recipientDistrict"
                value={values.recipientDistrict}
                onChange={(event) =>
                  updateField("recipientDistrict", event.target.value)
                }
                disabled={saving}
                className={`select w-full ${
                  errors.recipientDistrict ? "select-error" : ""
                }`}
                aria-invalid={Boolean(errors.recipientDistrict)}
                aria-describedby={
                  errors.recipientDistrict
                    ? "request-recipient-district-error"
                    : undefined
                }
              >
                <option value="">Select district</option>
                {districts.map((district) => (
                  <option key={district.id} value={district.name}>
                    {district.name}
                  </option>
                ))}
              </select>
              <FieldError
                id="request-recipient-district-error"
                message={errors.recipientDistrict}
              />
            </div>

            <div>
              <label
                htmlFor={FIELD_IDS.recipientUpazila}
                className="mb-1.5 block text-sm font-semibold text-secondary"
              >
                Recipient upazila
              </label>
              <select
                id={FIELD_IDS.recipientUpazila}
                name="recipientUpazila"
                value={values.recipientUpazila}
                onChange={(event) =>
                  updateField("recipientUpazila", event.target.value)
                }
                disabled={saving || !values.recipientDistrict}
                className={`select w-full ${
                  errors.recipientUpazila ? "select-error" : ""
                }`}
                aria-invalid={Boolean(errors.recipientUpazila)}
                aria-describedby={
                  errors.recipientUpazila
                    ? "request-recipient-upazila-error"
                    : undefined
                }
              >
                <option value="">
                  {values.recipientDistrict
                    ? "Select upazila"
                    : "Choose district first"}
                </option>
                {upazilas.map((upazila) => (
                  <option key={upazila.id} value={upazila.name}>
                    {upazila.name}
                  </option>
                ))}
              </select>
              <FieldError
                id="request-recipient-upazila-error"
                message={errors.recipientUpazila}
              />
            </div>

            <div>
              <label
                htmlFor={FIELD_IDS.hospitalName}
                className="mb-1.5 block text-sm font-semibold text-secondary"
              >
                Hospital name
              </label>
              <input
                id={FIELD_IDS.hospitalName}
                name="hospitalName"
                type="text"
                autoComplete="off"
                value={values.hospitalName}
                onChange={(event) =>
                  updateField("hospitalName", event.target.value)
                }
                disabled={saving}
                placeholder="e.g. Dhaka Medical College Hospital"
                className={`input w-full ${
                  errors.hospitalName ? "input-error" : ""
                }`}
                aria-invalid={Boolean(errors.hospitalName)}
                aria-describedby={
                  errors.hospitalName
                    ? "request-hospital-name-error"
                    : undefined
                }
              />
              <FieldError
                id="request-hospital-name-error"
                message={errors.hospitalName}
              />
            </div>

            <div className="sm:col-span-2 lg:col-span-3">
              <label
                htmlFor={FIELD_IDS.address}
                className="mb-1.5 block text-sm font-semibold text-secondary"
              >
                Full address
              </label>
              <input
                id={FIELD_IDS.address}
                name="address"
                type="text"
                autoComplete="off"
                value={values.address}
                onChange={(event) =>
                  updateField("address", event.target.value)
                }
                disabled={saving}
                placeholder="e.g. Zahir Raihan Rd, Dhaka"
                className={`input w-full ${
                  errors.address ? "input-error" : ""
                }`}
                aria-invalid={Boolean(errors.address)}
                aria-describedby={
                  errors.address ? "request-address-error" : undefined
                }
              />
              <FieldError
                id="request-address-error"
                message={errors.address}
              />
            </div>
          </div>
        </section>

        {/* Date and time */}
        <section
          aria-labelledby="request-schedule-heading"
          className="border-t border-base-300 pt-7"
        >
          <SectionTitle
            id="request-schedule-heading"
            icon={FiCalendar}
            title="Donation date and time"
            hint="When the donor should arrive at the hospital."
          />
          <div className="mt-4 grid gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor={FIELD_IDS.donationDate}
                className="mb-1.5 block text-sm font-semibold text-secondary"
              >
                Donation date
              </label>
              <input
                id={FIELD_IDS.donationDate}
                name="donationDate"
                type="date"
                value={values.donationDate}
                min={isEdit ? undefined : today}
                onChange={(event) =>
                  updateField("donationDate", event.target.value)
                }
                disabled={saving}
                className={`input w-full ${
                  errors.donationDate ? "input-error" : ""
                }`}
                aria-invalid={Boolean(errors.donationDate)}
                aria-describedby={
                  errors.donationDate
                    ? "request-donation-date-error"
                    : undefined
                }
              />
              <FieldError
                id="request-donation-date-error"
                message={errors.donationDate}
              />
            </div>

            <div>
              <label
                htmlFor={FIELD_IDS.donationTime}
                className="mb-1.5 block text-sm font-semibold text-secondary"
              >
                Donation time
              </label>
              <input
                id={FIELD_IDS.donationTime}
                name="donationTime"
                type="time"
                value={values.donationTime}
                onChange={(event) =>
                  updateField("donationTime", event.target.value)
                }
                disabled={saving}
                className={`input w-full ${
                  errors.donationTime ? "input-error" : ""
                }`}
                aria-invalid={Boolean(errors.donationTime)}
                aria-describedby={
                  errors.donationTime
                    ? "request-donation-time-error"
                    : undefined
                }
              />
              <FieldError
                id="request-donation-time-error"
                message={errors.donationTime}
              />
            </div>
          </div>
        </section>

        {/* Message */}
        <section
          aria-labelledby="request-message-heading"
          className="border-t border-base-300 pt-7"
        >
          <SectionTitle
            id="request-message-heading"
            icon={FiFileText}
            title="Message for donors"
            hint="Explain the condition, how urgent it is and anything a donor should know."
          />
          <div className="mt-4">
            <label
              htmlFor={FIELD_IDS.message}
              className="mb-1.5 block text-sm font-semibold text-secondary"
            >
              Request message
            </label>
            <textarea
              id={FIELD_IDS.message}
              name="message"
              rows={5}
              value={values.message}
              onChange={(event) => updateField("message", event.target.value)}
              disabled={saving}
              placeholder="e.g. My father needs O+ blood for a bypass surgery at Dhaka Medical College Hospital. Please contact us if you can donate."
              className={`textarea w-full min-h-32 leading-6 ${
                errors.message ? "textarea-error" : ""
              }`}
              aria-invalid={Boolean(errors.message)}
              aria-describedby={
                errors.message
                  ? "request-message-error"
                  : "request-message-help"
              }
            />
            <div className="mt-1 flex items-start justify-between gap-3">
              <FieldError
                id="request-message-error"
                message={errors.message}
              />
              <p
                id="request-message-help"
                className={`ml-auto shrink-0 text-xs ${
                  values.message.length > REQUEST_LIMITS.messageMax
                    ? "font-medium text-error"
                    : "text-base-content/50"
                }`}
              >
                {values.message.length}/{REQUEST_LIMITS.messageMax}
              </p>
            </div>
          </div>
        </section>

        {/* Actions */}
        <div className="flex flex-col-reverse gap-2 border-t border-base-300 pt-5 sm:flex-row sm:items-center sm:justify-end">
          <Link href={cancelHref} className="btn btn-ghost gap-2">
            <FiX aria-hidden="true" />
            {cancelLabel}
          </Link>
          <button
            type="submit"
            disabled={saving}
            className="btn btn-primary gap-2"
          >
            {saving ? (
              <span
                className="loading loading-spinner loading-xs"
                aria-hidden="true"
              />
            ) : (
              <FiSend aria-hidden="true" />
            )}
            {saving
              ? isEdit
                ? "Updating..."
                : "Posting request..."
              : isEdit
                ? "Update donation request"
                : "Request blood"}
          </button>
        </div>
      </div>
    </form>
  );
}
