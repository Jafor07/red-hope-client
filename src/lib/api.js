import { authClient } from "./auth-client";

export const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

export function apiUrl(path) {
  const safePath = `/${String(path || "").replace(/^\/+/, "")}`;
  return `${API_URL}${safePath}`;
}

/**
 * Calls the Express API with the current Better Auth JWT in the Authorization
 * header. Throws an Error with a `.status` property when the API rejects the
 * request. Use this from client components only.
 */
export async function api(path, { method = "GET", body, token, public: isPublic = false } = {}) {
  let jwt = token;

  if (!jwt && !isPublic) {
    const { data, error } = await authClient.token();
    if (error || !data?.token) {
      const authError = new Error(
        error?.message || "Your session has expired. Please log in again.",
      );
      authError.status = 401;
      throw authError;
    }
    jwt = data.token;
  }

  let response;
  try {
    response = await fetch(apiUrl(path), {
      method,
      cache: "no-store",
      headers: {
        ...(body !== undefined && { "Content-Type": "application/json" }),
        ...(jwt && { Authorization: `Bearer ${jwt}` }),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    const networkError = new Error(
      "Could not reach the server. Please check your connection and try again.",
    );
    networkError.status = 0;
    throw networkError;
  }

  const json = await response.json().catch(() => ({}));

  if (!response.ok) {
    const apiError = new Error(json.message || "Request failed");
    apiError.status = response.status;
    // Validation errors from the API, e.g. { recipientName: "..." }.
    if (json.errors && typeof json.errors === "object") {
      apiError.errors = json.errors;
    }
    throw apiError;
  }

  return json;
}
