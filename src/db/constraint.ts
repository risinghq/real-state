import { isRecord } from "@/lib/validation";

// Postgres codes: a value that must be unique, and a reference to a row that
// does not exist.
const BROKEN = new Set<unknown>(["23505", "23503"]);

// Drizzle wraps the driver's error, which names the broken constraint.
export function brokenConstraint(error: unknown): unknown {
  const cause = error instanceof Error ? error.cause : undefined;
  return isRecord(cause) && BROKEN.has(cause.code)
    ? cause.constraint
    : undefined;
}
