import { MongoClient } from "mongodb";

/**
 * Shared MongoDB client for the Next.js server (Better Auth database).
 *
 * - In development the client is cached on globalThis so hot reloads do not
 *   open a new connection pool on every change.
 * - `hasMongoConfig` lets health checks and build-time code detect a missing
 *   MONGODB_URI without exposing any connection details.
 */
const uri = process.env.MONGODB_URI;
const dbName = process.env.DB_NAME || "roktosetu";

export const client =
  globalThis._mongo ?? new MongoClient(uri || "mongodb://127.0.0.1:27017");

if (process.env.NODE_ENV !== "production") {
  globalThis._mongo = client;
}

export const db = client.db(dbName);
export const hasMongoConfig = Boolean(uri);
