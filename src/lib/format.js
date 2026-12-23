/**
 * Formats a date (Date or ISO string) as "23 Dec 2026" in Bangladesh time.
 * Used on the server, so the result never depends on the visitor's locale.
 */
export function formatDate(value) {
  if (!value) return "";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Dhaka",
  });
}
