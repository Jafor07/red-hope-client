import { BLOOD_GROUPS } from "./constants";

/**
 * Red-cell compatibility: donor group -> recipient groups it can give to.
 * Source: standard ABO/Rh red-cell compatibility table (also used in the
 * project guide). The hospital always cross-matches before a transfusion.
 */
export const CAN_GIVE_TO = {
  "O-": ["O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"],
  "O+": ["O+", "A+", "B+", "AB+"],
  "A-": ["A-", "A+", "AB-", "AB+"],
  "A+": ["A+", "AB+"],
  "B-": ["B-", "B+", "AB-", "AB+"],
  "B+": ["B+", "AB+"],
  "AB-": ["AB-", "AB+"],
  "AB+": ["AB+"],
};

export function canDonateTo(donorGroup, recipientGroup) {
  return CAN_GIVE_TO[donorGroup]?.includes(recipientGroup) ?? false;
}

/** Recipient groups that a donor with `donorGroup` can give red cells to. */
export function recipientsForDonor(donorGroup) {
  return CAN_GIVE_TO[donorGroup] ?? [];
}

/** Donor groups that can give red cells to a patient with `recipientGroup`. */
export function donorsForRecipient(recipientGroup) {
  return BLOOD_GROUPS.filter((group) => canDonateTo(group, recipientGroup));
}
