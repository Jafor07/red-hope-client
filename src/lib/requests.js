import { ObjectId } from "mongodb";
import { db, hasMongoConfig } from "./mongodb";

/**
 * Server-component helper for reading a donation request straight out of
 * MongoDB. Used only to guard server pages (edit page ownership, details
 * page 404) and to prefill the edit form. Never import this from a client
 * component, and never rely on it for writes - the Express API owns every
 * create/update/delete rule.
 */
const OBJECT_ID_PATTERN = /^[0-9a-fA-F]{24}$/;

export function isValidRequestId(id) {
  return typeof id === "string" && OBJECT_ID_PATTERN.test(id);
}

export async function getRequestDoc(id) {
  if (!isValidRequestId(id) || !hasMongoConfig) return null;
  return db.collection("donationRequests").findOne({ _id: new ObjectId(id) });
}
