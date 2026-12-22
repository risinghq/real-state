import { execFileSync } from "node:child_process";

import { Client } from "pg";

// The tests erase accounts, so they never read DATABASE_URL.
export const databaseUrl =
  process.env.E2E_DATABASE_URL ??
  "postgres://postgres:e2e@localhost:5433/postgres";

export const admin = {
  email: "admin@example.invalid",
  password: "correct-horse-battery",
};
// What the setup test saves on the first sign-in.
export const company = {
  name: "Inmobiliaria Prueba",
  phone: "+51 1 555 0100",
  email: "contacto@example.invalid",
  address: "Av. Larco 100, Miraflores, Lima",
};
export const adminState = "test-results/admin.json";

// The one sample listing without a position.
export const unplacedListing = "majestic-bay-villas";

export const STAFF = 120;
export const cronSecret = "end-to-end-cron-secret";

// Leaves the sample listings, one admin and enough agents for three pages of
// staff.
export async function resetDatabase() {
  const client = new Client({ connectionString: databaseUrl });
  await client.connect();
  try {
    await client.query("DELETE FROM listing WHERE id NOT LIKE 'sample-%'");
    await client.query("DELETE FROM agent WHERE id NOT LIKE 'sample-%'");
    await client.query("UPDATE listing SET position = NULL WHERE slug = $1", [
      unplacedListing,
    ]);
    await client.query("TRUNCATE company");
    // Also clears the hourly limit on enquiries.
    await client.query("TRUNCATE enquiry");
    await client.query(
      'TRUNCATE "user", session, account, verification, rate_limit CASCADE',
    );
    execFileSync("bun", ["scripts/seed-admin.ts"], {
      env: {
        ...process.env,
        DATABASE_URL: databaseUrl,
        SEED_ADMIN_EMAIL: admin.email,
        SEED_ADMIN_PASSWORD: admin.password,
      },
    });
    await client.query(
      `INSERT INTO "user" (id, name, email, email_verified, role, created_at, updated_at)
       SELECT 'member-' || n, 'Member ' || n, 'member-' || n || '@example.invalid',
              true, 'agent', now() + n * interval '1 second', now()
       FROM generate_series(1, $1::int) AS n`,
      [STAFF - 1],
    );
  } finally {
    await client.end();
  }
}
