import { BLOOD_GROUPS, PASSWORD_MIN_LENGTH } from "./constants";
import { getUpazilasByDistrictName } from "./locations";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmail(value) {
  return (
    typeof value === "string" &&
    value.trim().length <= 254 &&
    EMAIL_PATTERN.test(value.trim())
  );
}

/**
 * Client-side registration checks (UX only). Better Auth and the API repeat
 * every important check on the server.
 */
export function validateRegisterForm(values) {
  const errors = {};

  const name = values.name?.trim() ?? "";
  if (name.length < 2) {
    errors.name = "Enter your full name (at least 2 characters).";
  } else if (name.length > 80) {
    errors.name = "Name must be 80 characters or fewer.";
  }

  if (!isValidEmail(values.email)) {
    errors.email = "Enter a valid email address.";
  }

  if (!BLOOD_GROUPS.includes(values.bloodGroup)) {
    errors.bloodGroup = "Select your blood group.";
  }

  if (!values.district) {
    errors.district = "Select your district.";
  }

  if (!values.upazila) {
    errors.upazila = "Select your upazila.";
  } else if (
    values.district &&
    !getUpazilasByDistrictName(values.district).some(
      (item) => item.name === values.upazila,
    )
  ) {
    errors.upazila = "Select a valid upazila for your district.";
  }

  if (!values.password || values.password.length < PASSWORD_MIN_LENGTH) {
    errors.password = `Password must be at least ${PASSWORD_MIN_LENGTH} characters.`;
  } else if (values.password.length > 128) {
    errors.password = "Password must be 128 characters or fewer.";
  }

  if (values.confirmPassword !== values.password) {
    errors.confirmPassword = "Passwords do not match.";
  }

  return errors;
}

export function validateLoginForm(values) {
  const errors = {};

  if (!isValidEmail(values.email)) {
    errors.email = "Enter a valid email address.";
  }
  if (!values.password) {
    errors.password = "Enter your password.";
  }

  return errors;
}
