import fs from "node:fs";
import path from "node:path";
import { sql } from "drizzle-orm";

/** Drizzle database handle (postgres-js in production, PGlite in dev/test). */
export type GeDb = any;

export function isGuestExperienceEnabled(): boolean {
  return process.env.ENABLE_GUEST_EXPERIENCE === "true";
}

let cached: Promise<GeDb> | null = null;

function migrationSql(): string {
  return fs.readFileSync(path.resolve(process.cwd(), "migrations/0006_guest_experience.sql"), "utf8");
}

async function open(): Promise<GeDb> {
  if (process.env.DATABASE_URL) {
    const { db } = await import("../database");
    // Fail closed: do not mount against a database that has not been migrated.
    try {
      await db.execute(sql`select 1 from pspl_ge_guest_access limit 1`);
    } catch {
      throw new Error(
        "Guest Experience tables missing. Apply migrations/0006_guest_experience.sql, then restart.",
      );
    }
    return db;
  }

  if (process.env.NODE_ENV === "production") {
    throw new Error("Guest Experience needs DATABASE_URL in production.");
  }

  // Dev/test with no DATABASE_URL: an in-process Postgres (PGlite) running the
  // exact same migration, so the SQL is exercised rather than mocked.
  const { PGlite } = await import("@electric-sql/pglite");
  const { drizzle } = await import("drizzle-orm/pglite");
  const client = new PGlite();
  await client.exec(migrationSql());
  return drizzle(client);
}

export function getGeDb(): Promise<GeDb> {
  if (!cached) {
    cached = open().catch((err) => {
      cached = null; // allow a retry after the operator fixes the cause
      throw err;
    });
  }
  return cached;
}

/** Test helper: drop the cached handle so the next call builds a fresh database. */
export function resetGeDbForTests() {
  cached = null;
}
