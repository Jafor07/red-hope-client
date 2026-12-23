"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  FiAlertCircle,
  FiCheck,
  FiEdit2,
  FiLock,
  FiShield,
  FiUploadCloud,
  FiX,
} from "react-icons/fi";
import BloodBadge from "@/components/site/BloodBadge";
import UserAvatar from "@/components/site/UserAvatar";
import { authClient } from "@/lib/auth-client";
import { BLOOD_GROUPS, ROLE_LABELS } from "@/lib/constants";
import { uploadAvatar, validateAvatarFile } from "@/lib/imgbb";
import { districts, getUpazilasByDistrictName } from "@/lib/locations";
import { validateProfileForm } from "@/lib/validation";

function toFormValues(source) {
  return {
    name: source.name || "",
    bloodGroup: source.bloodGroup || "",
    district: source.district || "",
    upazila: source.upazila || "",
  };
}

// Keeps read-only fields readable instead of washing them out.
const READ_ONLY_FIELD =
  "disabled:cursor-not-allowed disabled:border-base-300 disabled:bg-base-200 disabled:text-secondary disabled:opacity-100";

/**
 * Profile form: view mode by default, "Edit profile" unlocks the fields and
 * reveals "Save changes" + "Cancel". Email is locked in both modes.
 *
 * Saving uploads a newly chosen photo to ImageBB (only when Save is clicked)
 * and sends only { name, image, bloodGroup, district, upazila } to
 * authClient.updateUser(). The server never accepts email, role or status
 * from this form in any case.
 */
export default function ProfileForm({ user, joinedLabel }) {
  const router = useRouter();
  const [baseline, setBaseline] = useState(() => toFormValues(user));
  const [values, setValues] = useState(() => toFormValues(user));
  const [savedImage, setSavedImage] = useState(user.image || "");
  const [editing, setEditing] = useState(false);
  const [avatarFile, setAvatarFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const previewUrlRef = useRef("");
  const nameInputRef = useRef(null);
  const fileInputRef = useRef(null);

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

  const roleLabel = ROLE_LABELS[user.role] || user.role;
  const isBlocked = user.status === "blocked";
  const displayImage = previewUrl || savedImage;
  const displayBloodGroup = values.bloodGroup || baseline.bloodGroup;
  const displayName = values.name.trim() || (editing ? "Your name" : baseline.name);

  function clearPreview() {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = "";
    }
    setPreviewUrl("");
    setAvatarFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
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
    if (!file) return;

    const error = validateAvatarFile(file);
    if (error) {
      toast.error(error);
      setErrors((prev) => ({ ...prev, avatar: error }));
      event.target.value = "";
      return;
    }

    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
    }
    const url = URL.createObjectURL(file);
    previewUrlRef.current = url;
    setAvatarFile(file);
    setPreviewUrl(url);
    setErrors((prev) => ({ ...prev, avatar: undefined }));
  }

  function handleKeepCurrentPhoto() {
    clearPreview();
    setErrors((prev) => ({ ...prev, avatar: undefined }));
  }

  function startEditing() {
    setValues(baseline);
    setErrors({});
    setFormError("");
    setEditing(true);
    window.requestAnimationFrame(() => nameInputRef.current?.focus());
  }

  function cancelEditing() {
    if (saving) return;
    clearPreview();
    setValues(baseline);
    setErrors({});
    setFormError("");
    setEditing(false);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!editing || saving) return;

    setFormError("");
    const nextErrors = validateProfileForm(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      toast.error("Please fix the highlighted fields.");
      return;
    }

    setSaving(true);
    try {
      let image = savedImage;
      if (avatarFile) {
        image = await uploadAvatar(avatarFile);
      }

      const saved = {
        name: values.name.trim(),
        bloodGroup: values.bloodGroup,
        district: values.district,
        upazila: values.upazila,
      };
      const payload = { ...saved };
      if (image) {
        payload.image = image;
      }

      const { error } = await authClient.updateUser(payload);
      if (error) {
        const message =
          error.message || "Could not update your profile. Please try again.";
        setFormError(message);
        toast.error(message);
        return;
      }

      clearPreview();
      setSavedImage(image);
      setBaseline(saved);
      setValues(saved);
      setEditing(false);
      toast.success("Profile updated");
      // Re-render the server components (sidebar, top bar, this page) with
      // the freshly saved user.
      router.refresh();
    } catch (error) {
      const message =
        error?.message || "Could not update your profile. Please try again.";
      setFormError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-box border border-base-300 bg-base-100 shadow-sm"
    >
      {/* Form header with the Edit / Save controls */}
      <div className="flex flex-col gap-4 border-b border-base-300 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div>
          <h2 className="font-display text-lg font-bold text-secondary sm:text-xl">
            Profile details
          </h2>
          <p className="mt-1 text-sm text-base-content/60" aria-live="polite">
            {editing
              ? "Editing - change the fields below, then save."
              : "Viewing your profile. Select Edit profile to make changes."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {editing ? (
            <>
              <button
                type="button"
                onClick={cancelEditing}
                disabled={saving}
                className="btn btn-ghost btn-sm gap-2"
              >
                <FiX aria-hidden="true" />
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="btn btn-primary btn-sm gap-2"
              >
                {saving ? (
                  <span
                    className="loading loading-spinner loading-xs"
                    aria-hidden="true"
                  />
                ) : (
                  <FiCheck aria-hidden="true" />
                )}
                {saving ? "Saving..." : "Save changes"}
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={startEditing}
              className="btn btn-primary btn-sm gap-2"
            >
              <FiEdit2 aria-hidden="true" />
              Edit profile
            </button>
          )}
        </div>
      </div>

      <div className="space-y-6 p-5 sm:p-6">
        {formError && (
          <div role="alert" className="alert alert-error text-sm">
            <FiAlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{formError}</span>
          </div>
        )}

        {/* Identity strip: avatar, name, badges and the drop-shaped blood group */}
        <div className="flex flex-col gap-4 rounded-box border border-base-300 bg-base-200/60 p-4 sm:flex-row sm:items-center sm:gap-5 sm:p-5">
          <UserAvatar
            user={{ name: displayName, image: displayImage }}
            className="h-20 w-20"
            textClassName="text-2xl"
          />
          <div className="min-w-0 flex-1">
            <p className="break-words font-display text-lg font-bold text-secondary">
              {displayName}
            </p>
            <p className="mt-0.5 break-all text-sm text-base-content/60">
              {user.email}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <span className="badge badge-secondary badge-sm">{roleLabel}</span>
              <span
                className={`badge badge-sm ${
                  isBlocked ? "badge-error" : "badge-success"
                }`}
              >
                {isBlocked ? "Blocked" : "Active"}
              </span>
              {joinedLabel && (
                <span className="text-xs text-base-content/50">
                  Member since {joinedLabel}
                </span>
              )}
            </div>
          </div>
          <div className="flex items-center gap-3 sm:flex-col sm:gap-1">
            <BloodBadge group={displayBloodGroup} size="lg" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-base-content/50">
              Blood group
            </span>
          </div>
        </div>

        {/* Photo picker: only while editing */}
        {editing && (
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <label
                className={`btn btn-outline btn-sm cursor-pointer gap-2 ${
                  saving ? "btn-disabled" : ""
                }`}
              >
                <FiUploadCloud aria-hidden="true" />
                {avatarFile ? "Choose another photo" : "Change photo"}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  className="sr-only"
                  onChange={handleAvatarChange}
                  disabled={saving}
                  aria-label="Upload a new profile photo"
                />
              </label>
              {avatarFile && (
                <button
                  type="button"
                  onClick={handleKeepCurrentPhoto}
                  disabled={saving}
                  className="btn btn-ghost btn-sm"
                >
                  Keep current photo
                </button>
              )}
            </div>
            <p className="mt-1.5 text-xs text-base-content/55">
              {avatarFile
                ? `${avatarFile.name} is ready - it uploads when you click Save changes.`
                : "JPG, PNG, WebP or GIF. Up to 2 MB."}
            </p>
            {errors.avatar && (
              <p className="mt-1 text-xs font-medium text-error">
                {errors.avatar}
              </p>
            )}
          </div>
        )}

        {/* Name + email */}
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="profile-name"
              className="mb-1.5 block text-sm font-semibold text-secondary"
            >
              Full name
            </label>
            <input
              ref={nameInputRef}
              id="profile-name"
              name="name"
              type="text"
              autoComplete="name"
              value={values.name}
              onChange={(event) => updateField("name", event.target.value)}
              disabled={!editing || saving}
              className={`input w-full ${READ_ONLY_FIELD} ${
                errors.name ? "input-error" : ""
              }`}
              placeholder="e.g. Ayesha Rahman"
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? "profile-name-error" : undefined}
            />
            {errors.name && (
              <p
                id="profile-name-error"
                className="mt-1 text-xs font-medium text-error"
              >
                {errors.name}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="profile-email"
              className="mb-1.5 block text-sm font-semibold text-secondary"
            >
              Email
            </label>
            <div className="relative">
              <input
                id="profile-email"
                name="email"
                type="email"
                value={user.email}
                disabled
                readOnly
                className={`input w-full pr-10 ${READ_ONLY_FIELD}`}
                aria-describedby="profile-email-help"
              />
              <FiLock
                className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-base-content/40"
                aria-hidden="true"
              />
            </div>
            <p id="profile-email-help" className="mt-1 text-xs text-base-content/55">
              Your email is used to log in and can&apos;t be changed.
            </p>
          </div>
        </div>

        {/* Blood group + district + upazila */}
        <div className="grid gap-5 sm:grid-cols-3">
          <div>
            <label
              htmlFor="profile-blood-group"
              className="mb-1.5 block text-sm font-semibold text-secondary"
            >
              Blood group
            </label>
            <select
              id="profile-blood-group"
              name="bloodGroup"
              value={values.bloodGroup}
              onChange={(event) => updateField("bloodGroup", event.target.value)}
              disabled={!editing || saving}
              className={`select w-full ${READ_ONLY_FIELD} ${
                errors.bloodGroup ? "select-error" : ""
              }`}
              aria-invalid={Boolean(errors.bloodGroup)}
              aria-describedby={
                errors.bloodGroup ? "profile-blood-group-error" : undefined
              }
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
                id="profile-blood-group-error"
                className="mt-1 text-xs font-medium text-error"
              >
                {errors.bloodGroup}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="profile-district"
              className="mb-1.5 block text-sm font-semibold text-secondary"
            >
              District
            </label>
            <select
              id="profile-district"
              name="district"
              value={values.district}
              onChange={(event) => updateField("district", event.target.value)}
              disabled={!editing || saving}
              className={`select w-full ${READ_ONLY_FIELD} ${
                errors.district ? "select-error" : ""
              }`}
              aria-invalid={Boolean(errors.district)}
              aria-describedby={
                errors.district ? "profile-district-error" : undefined
              }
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
                id="profile-district-error"
                className="mt-1 text-xs font-medium text-error"
              >
                {errors.district}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="profile-upazila"
              className="mb-1.5 block text-sm font-semibold text-secondary"
            >
              Upazila
            </label>
            <select
              id="profile-upazila"
              name="upazila"
              value={values.upazila}
              onChange={(event) => updateField("upazila", event.target.value)}
              disabled={!editing || saving || !values.district}
              className={`select w-full ${READ_ONLY_FIELD} ${
                errors.upazila ? "select-error" : ""
              }`}
              aria-invalid={Boolean(errors.upazila)}
              aria-describedby={
                errors.upazila ? "profile-upazila-error" : undefined
              }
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
                id="profile-upazila-error"
                className="mt-1 text-xs font-medium text-error"
              >
                {errors.upazila}
              </p>
            )}
          </div>
        </div>

        {/* Read-only account rules */}
        <div className="rounded-box border border-base-300 bg-base-200/50 p-4">
          <div className="flex items-start gap-3">
            <FiShield
              className="mt-0.5 h-4 w-4 shrink-0 text-accent"
              aria-hidden="true"
            />
            <p className="text-xs leading-5 text-base-content/65">
              <span className="font-semibold text-secondary">
                Role and account status are read-only.
              </span>{" "}
              Your role ({roleLabel}) and status ({isBlocked ? "Blocked" : "Active"})
              can only be changed by an administrator.
            </p>
          </div>
        </div>
      </div>
    </form>
  );
}
