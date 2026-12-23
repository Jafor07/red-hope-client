import {
  BLOOD_GROUPS,
  PASSWORD_MIN_LENGTH,
  REQUEST_LIMITS,
} from "./constants";
import { districts, getUpazilasByDistrictName } from "./locations";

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

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

function isRealDate(value) {
  if (!DATE_PATTERN.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

/**
 * Client-side checks for the create / edit donation request form (UX only).
 * The Express API repeats every check on the server.
 */
export function validateRequestForm(values) {
  const errors = {};

  const recipientName = values.recipientName?.trim() ?? "";
  if (recipientName.length < REQUEST_LIMITS.recipientNameMin) {
    errors.recipientName = "Enter the recipient's name (at least 2 characters).";
  } else if (recipientName.length > REQUEST_LIMITS.recipientNameMax) {
    errors.recipientName = "Recipient name must be 80 characters or fewer.";
  }

  const district = values.recipientDistrict?.trim() ?? "";
  if (!district) {
    errors.recipientDistrict = "Select the recipient's district.";
  } else if (!districts.some((item) => item.name === district)) {
    errors.recipientDistrict = "Select a valid district.";
  }

  const upazila = values.recipientUpazila?.trim() ?? "";
  if (!upazila) {
    errors.recipientUpazila = "Select the recipient's upazila.";
  } else if (
    district &&
    !getUpazilasByDistrictName(district).some((item) => item.name === upazila)
  ) {
    errors.recipientUpazila = "Select a valid upazila for the recipient's district.";
  }

  const hospitalName = values.hospitalName?.trim() ?? "";
  if (hospitalName.length < REQUEST_LIMITS.hospitalNameMin) {
    errors.hospitalName = "Enter the hospital name (at least 2 characters).";
  } else if (hospitalName.length > REQUEST_LIMITS.hospitalNameMax) {
    errors.hospitalName = "Hospital name must be 120 characters or fewer.";
  }

  const address = values.address?.trim() ?? "";
  if (address.length < REQUEST_LIMITS.addressMin) {
    errors.address = "Enter the full address (at least 5 characters).";
  } else if (address.length > REQUEST_LIMITS.addressMax) {
    errors.address = "Address must be 200 characters or fewer.";
  }

  if (!BLOOD_GROUPS.includes(values.bloodGroup)) {
    errors.bloodGroup = "Select the required blood group.";
  }

  const donationDate = values.donationDate?.trim() ?? "";
  if (!donationDate) {
    errors.donationDate = "Choose the donation date.";
  } else if (!isRealDate(donationDate)) {
    errors.donationDate = "Choose a valid donation date.";
  }

  const donationTime = values.donationTime?.trim() ?? "";
  if (!donationTime) {
    errors.donationTime = "Choose the donation time.";
  } else if (!TIME_PATTERN.test(donationTime)) {
    errors.donationTime = "Choose a valid time (HH:mm).";
  }

  const message = values.message?.trim() ?? "";
  if (message.length < REQUEST_LIMITS.messageMin) {
    errors.message = "Please write at least 10 characters about why blood is needed.";
  } else if (message.length > REQUEST_LIMITS.messageMax) {
    errors.message = "Message must be 1000 characters or fewer.";
  }

  return errors;
}
