import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { Pool } from "pg";

// Applies the committed SQL in ./drizzle. The app never applies schema itself.
const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  // A preview without a database still builds, with no listings.
  if (process.env.VERCEL_ENV === "preview") process.exit(0);
  console.error("DATABASE_URL is not set.");
  process.exit(1);
}

const pool = new Pool({ connectionString, max: 1 });

try {
  await migrate(drizzle(pool), { migrationsFolder: "./drizzle" });
  console.log("Migrations applied.");
} catch (error) {
  // Drizzle's message is only the query. The reason is the cause.
  console.error("Migration failed:", error);
  process.exitCode = 1;
} finally {
  await pool.end();
}
