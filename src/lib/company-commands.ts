import "server-only";
import { db } from "@/db";
import { company } from "@/db/schema";
import type { CommandResult } from "@/lib/staff-commands";
import { parseCompany } from "@/lib/validation";

export async function saveCompany(input: unknown): Promise<CommandResult> {
  const parsed = parseCompany(input);
  if (!parsed.ok) return parsed;

  try {
    await db
      .insert(company)
      .values(parsed.value)
      .onConflictDoUpdate({ target: company.id, set: parsed.value });
    return { ok: true };
  } catch (error) {
    console.error("Company command failed", error);
    return { ok: false, error: "failed" };
  }
}
