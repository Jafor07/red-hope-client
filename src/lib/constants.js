export const BLOOD_GROUPS = [
  "A+",
  "A-",
  "B+",
  "B-",
  "AB+",
  "AB-",
  "O+",
  "O-",
];

export const ROLES = ["donor", "volunteer", "admin"];

export const USER_STATUSES = ["active", "blocked"];

export const ROLE_LABELS = {
  donor: "Donor",
  volunteer: "Volunteer",
  admin: "Admin",
};

export const PASSWORD_MIN_LENGTH = 8;

export const REQUEST_STATUSES = ["pending", "inprogress", "done", "canceled"];

export const REQUEST_STATUS_LABELS = {
  pending: "Pending",
  inprogress: "In progress",
  done: "Done",
  canceled: "Canceled",
};

/** Kept in sync with the server's `REQUEST_LIMITS` in the donationRequest module. */
export const REQUEST_LIMITS = {
  recipientNameMin: 2,
  recipientNameMax: 80,
  hospitalNameMin: 2,
  hospitalNameMax: 120,
  addressMin: 5,
  addressMax: 200,
  messageMin: 10,
  messageMax: 1000,
  perPage: 10,
};
