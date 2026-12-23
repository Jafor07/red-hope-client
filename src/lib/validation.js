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

export const CONTACT_LIMITS = {
  nameMin: 2,
  nameMax: 80,
  messageMin: 10,
  messageMax: 2000,
};

/** Client-side checks for the home page contact form (UX only). */
export function validateContactForm(values) {
  const errors = {};

  const name = values.name?.trim() ?? "";
  if (name.length < CONTACT_LIMITS.nameMin) {
    errors.name = "Enter your name (at least 2 characters).";
  } else if (name.length > CONTACT_LIMITS.nameMax) {
    errors.name = "Name must be 80 characters or fewer.";
  }

  if (!isValidEmail(values.email)) {
    errors.email = "Enter a valid email address.";
  }

  const message = values.message?.trim() ?? "";
  if (message.length < CONTACT_LIMITS.messageMin) {
    errors.message = "Please write at least 10 characters in your message.";
  } else if (message.length > CONTACT_LIMITS.messageMax) {
    errors.message = "Message must be 2000 characters or fewer.";
  }

  return errors;
}

/**
 * Shared checks for the donor fields used by registration and the profile
 * page. Better Auth (src/lib/auth.js) repeats every one of them on the server.
 */
function validateProfileFields(values) {
  const errors = {};

  const name = values.name?.trim() ?? "";
  if (name.length < 2) {
    errors.name = "Enter your full name (at least 2 characters).";
  } else if (name.length > 80) {
    errors.name = "Name must be 80 characters or fewer.";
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

  return errors;
}

/**
 * Client-side checks for the profile page (UX only). name, bloodGroup,
 * district and upazila are validated again by Better Auth on update; email,
 * role and status are never sent.
 */
export function validateProfileForm(values) {
  return validateProfileFields(values);
}

/**
 * Client-side registration checks (UX only). Better Auth and the API repeat
 * every important check on the server.
 */
export function validateRegisterForm(values) {
  const errors = validateProfileFields(values);

  if (!isValidEmail(values.email)) {
    errors.email = "Enter a valid email address.";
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
