"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { FiEye, FiEyeOff, FiUploadCloud, FiUser } from "react-icons/fi";
import { authClient } from "@/lib/auth-client";
import { BLOOD_GROUPS, PASSWORD_MIN_LENGTH } from "@/lib/constants";
import { uploadAvatar, validateAvatarFile } from "@/lib/imgbb";
import { districts, getUpazilasByDistrictName } from "@/lib/locations";
import { getSafeNextPath } from "@/lib/redirect";
import { validateRegisterForm } from "@/lib/validation";

const INITIAL_VALUES = {
  name: "",
  email: "",
  bloodGroup: "",
  district: "",
  upazila: "",
  password: "",
  confirmPassword: "",
};

export default function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = getSafeNextPath(searchParams.get("next"));
  const [values, setValues] = useState(INITIAL_VALUES);
  const [avatarFile, setAvatarFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const previewUrlRef = useRef("");

  const upazilas = useMemo(
    () => getUpazilasByDistrictName(values.district),
    [values.district],
  );

  // Object URLs must be released when the form unmounts.
  useEffect(
    () => () => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
      }
    },
    [],
  );

  function selectAvatar(file) {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
    }
    const url = file ? URL.createObjectURL(file) : "";
    previewUrlRef.current = url;
    setAvatarFile(file);
    setPreviewUrl(url);
  }

  function updateField(field, value) {
    setValues((prev) => {
      if (field === "district") {
        return { ...prev, district: value, upazila: "" };
      }
      return { ...prev, [field]: value };
    });
    setErrors((prev) => ({
      ...prev,
      [field]: undefined,
      ...(field === "district" ? { upazila: undefined } : {}),
    }));
    setFormError("");
  }

  function handleAvatarChange(event) {
    const file = event.target.files?.[0] ?? null;
    if (!file) {
      selectAvatar(null);
      return;
    }
    const error = validateAvatarFile(file);
    if (error) {
      setErrors((prev) => ({ ...prev, avatar: error }));
      selectAvatar(null);
      event.target.value = "";
      return;
    }
    setErrors((prev) => ({ ...prev, avatar: undefined }));
    selectAvatar(file);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (submitting) return;

    setFormError("");
    const nextErrors = validateRegisterForm(values);
    if (!avatarFile) {
      nextErrors.avatar = "Profile photo is required.";
    }
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      toast.error("Please fix the highlighted fields.");
      return;
    }

    setSubmitting(true);
    try {
      const image = await uploadAvatar(avatarFile);

      const { error } = await authClient.signUp.email({
        name: values.name.trim(),
        email: values.email.trim().toLowerCase(),
        password: values.password,
        image,
        bloodGroup: values.bloodGroup,
        district: values.district,
        upazila: values.upazila,
      });

      if (error) {
        const message =
          error.message || "Could not create your account. Please try again.";
        setFormError(message);
        toast.error(message);
        return;
      }

      toast.success("Account created. Welcome to RoktoSetu!");
      setValues(INITIAL_VALUES);
      selectAvatar(null);
      router.push(nextPath);
      router.refresh();
    } catch (error) {
      const message =
        error?.message || "Could not create your account. Please try again.";
      setFormError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {formError && (
        <div role="alert" className="alert alert-error text-sm">
          <span>{formError}</span>
        </div>
      )}

      {/* Avatar */}
      <div>
        <span className="mb-1.5 block text-sm font-semibold text-secondary">
          Profile photo
        </span>
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border border-base-300 bg-base-200 text-base-content/40">
            {previewUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={previewUrl}
                alt="Avatar preview"
                className="h-full w-full object-cover"
              />
            ) : (
              <FiUser className="h-6 w-6" aria-hidden="true" />
            )}
          </div>
          <div className="min-w-0">
            <label
              className={`btn btn-outline btn-sm cursor-pointer gap-2 ${
                submitting ? "btn-disabled" : ""
              }`}
            >
              <FiUploadCloud aria-hidden="true" />
              {avatarFile ? "Change photo" : "Upload photo"}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                className="sr-only"
                onChange={handleAvatarChange}
                disabled={submitting}
                aria-label="Upload profile photo"
              />
            </label>
            <p className="mt-1.5 text-xs text-base-content/55">
              JPG, PNG, WebP or GIF. Up to 2 MB.
            </p>
          </div>
        </div>
        {errors.avatar && (
          <p className="mt-1 text-xs font-medium text-error">{errors.avatar}</p>
        )}
      </div>

      {/* Name + email */}
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="register-name"
            className="mb-1.5 block text-sm font-semibold text-secondary"
          >
            Full name
          </label>
          <input
            id="register-name"
            name="name"
            type="text"
            autoComplete="name"
            value={values.name}
            onChange={(event) => updateField("name", event.target.value)}
            className={`input w-full ${errors.name ? "input-error" : ""}`}
            placeholder="e.g. Ayesha Rahman"
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "register-name-error" : undefined}
            disabled={submitting}
          />
          {errors.name && (
            <p
              id="register-name-error"
              className="mt-1 text-xs font-medium text-error"
            >
              {errors.name}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="register-email"
            className="mb-1.5 block text-sm font-semibold text-secondary"
          >
            Email
          </label>
          <input
            id="register-email"
            name="email"
            type="email"
            autoComplete="email"
            value={values.email}
            onChange={(event) => updateField("email", event.target.value)}
            className={`input w-full ${errors.email ? "input-error" : ""}`}
            placeholder="you@example.com"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "register-email-error" : undefined}
            disabled={submitting}
          />
          {errors.email && (
            <p
              id="register-email-error"
              className="mt-1 text-xs font-medium text-error"
            >
              {errors.email}
            </p>
          )}
        </div>
      </div>

      {/* Blood group + district + upazila */}
      <div className="grid gap-5 sm:grid-cols-3">
        <div>
          <label
            htmlFor="register-blood-group"
            className="mb-1.5 block text-sm font-semibold text-secondary"
          >
            Blood group
          </label>
          <select
            id="register-blood-group"
            name="bloodGroup"
            value={values.bloodGroup}
            onChange={(event) =>
              updateField("bloodGroup", event.target.value)
            }
            className={`select w-full ${errors.bloodGroup ? "select-error" : ""}`}
            aria-invalid={Boolean(errors.bloodGroup)}
            aria-describedby={
              errors.bloodGroup ? "register-blood-group-error" : undefined
            }
            disabled={submitting}
          >
            <option value="">Select</option>
            {BLOOD_GROUPS.map((group) => (
              <option key={group} value={group}>
                {group}
              </option>
            ))}
          </select>
          {errors.bloodGroup && (
            <p
              id="register-blood-group-error"
              className="mt-1 text-xs font-medium text-error"
            >
              {errors.bloodGroup}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="register-district"
            className="mb-1.5 block text-sm font-semibold text-secondary"
          >
            District
          </label>
          <select
            id="register-district"
            name="district"
            value={values.district}
            onChange={(event) => updateField("district", event.target.value)}
            className={`select w-full ${errors.district ? "select-error" : ""}`}
            aria-invalid={Boolean(errors.district)}
            aria-describedby={
              errors.district ? "register-district-error" : undefined
            }
            disabled={submitting}
          >
            <option value="">Select</option>
            {districts.map((district) => (
              <option key={district.id} value={district.name}>
                {district.name}
              </option>
            ))}
          </select>
          {errors.district && (
            <p
              id="register-district-error"
              className="mt-1 text-xs font-medium text-error"
            >
              {errors.district}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="register-upazila"
            className="mb-1.5 block text-sm font-semibold text-secondary"
          >
            Upazila
          </label>
          <select
            id="register-upazila"
            name="upazila"
            value={values.upazila}
            onChange={(event) => updateField("upazila", event.target.value)}
            className={`select w-full ${errors.upazila ? "select-error" : ""}`}
            aria-invalid={Boolean(errors.upazila)}
            aria-describedby={
              errors.upazila ? "register-upazila-error" : undefined
            }
            disabled={submitting || !values.district}
          >
            <option value="">
              {values.district ? "Select" : "Choose district first"}
            </option>
            {upazilas.map((upazila) => (
              <option key={upazila.id} value={upazila.name}>
                {upazila.name}
              </option>
            ))}
          </select>
          {errors.upazila && (
            <p
              id="register-upazila-error"
              className="mt-1 text-xs font-medium text-error"
            >
              {errors.upazila}
            </p>
          )}
        </div>
      </div>

      {/* Passwords */}
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="register-password"
            className="mb-1.5 block text-sm font-semibold text-secondary"
          >
            Password
          </label>
          <div className="relative">
            <input
              id="register-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              value={values.password}
              onChange={(event) => updateField("password", event.target.value)}
              className={`input w-full pr-10 ${
                errors.password ? "input-error" : ""
              }`}
              placeholder={`At least ${PASSWORD_MIN_LENGTH} characters`}
              aria-invalid={Boolean(errors.password)}
              aria-describedby={
                errors.password ? "register-password-error" : undefined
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
              id="register-password-error"
              className="mt-1 text-xs font-medium text-error"
            >
              {errors.password}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="register-confirm-password"
            className="mb-1.5 block text-sm font-semibold text-secondary"
          >
            Confirm password
          </label>
          <div className="relative">
            <input
              id="register-confirm-password"
              name="confirmPassword"
              type={showConfirm ? "text" : "password"}
              autoComplete="new-password"
              value={values.confirmPassword}
              onChange={(event) =>
                updateField("confirmPassword", event.target.value)
              }
              className={`input w-full pr-10 ${
                errors.confirmPassword ? "input-error" : ""
              }`}
              placeholder="Repeat your password"
              aria-invalid={Boolean(errors.confirmPassword)}
              aria-describedby={
                errors.confirmPassword
                  ? "register-confirm-password-error"
                  : undefined
              }
              disabled={submitting}
            />
            <button
              type="button"
              onClick={() => setShowConfirm((visible) => !visible)}
              className="btn btn-ghost btn-xs absolute right-1 top-1/2 -translate-y-1/2"
              aria-label={showConfirm ? "Hide password" : "Show password"}
            >
              {showConfirm ? <FiEyeOff /> : <FiEye />}
            </button>
          </div>
          {errors.confirmPassword && (
            <p
              id="register-confirm-password-error"
              className="mt-1 text-xs font-medium text-error"
            >
              {errors.confirmPassword}
            </p>
          )}
        </div>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="btn btn-primary w-full gap-2"
      >
        {submitting && (
          <span className="loading loading-spinner loading-sm" aria-hidden="true" />
        )}
        {submitting ? "Creating account..." : "Create donor account"}
      </button>

      <p className="text-center text-sm text-base-content/65">
        Already have an account?{" "}
        <Link
          href={
            nextPath !== "/dashboard"
              ? `/login?next=${encodeURIComponent(nextPath)}`
              : "/login"
          }
          className="link link-primary font-semibold"
        >
          Log in
        </Link>
      </p>
    </form>
  );
}
