import { neon } from "@neondatabase/serverless";
import { config } from "./config.js";

// Lazily created so the server can boot (e.g. for /health) before DATABASE_URL is set.
export function getSql() {
  if (!config.databaseUrl) {
    throw new Error("DATABASE_URL is not set");
  }
  return neon(config.databaseUrl);
}
