import "server-only";
import { createHmac } from "node:crypto";

import { and, count, eq, gt, sql } from "drizzle-orm";

import { db } from "@/db";
import { enquiry } from "@/db/schema";
import { readAuthSecret } from "@/lib/env";
import type { CommandResult } from "@/lib/staff-commands";
import { parseEnquiry, parseEnquiryId } from "@/lib/validation";

export const ENQUIRIES_PER_HOUR = 5;

// Only a keyed hash of the address is stored, enough to count its enquiries.
const hashSender = (address: string) =>
  createHmac("sha256", readAuthSecret() ?? "development")
    .update(address)
    .digest("hex");

// Anyone can call this: it accepts a few enquiries an hour from one address.
export async function createEnquiry(
  input: unknown,
  address: string,
): Promise<CommandResult> {
  const parsed = parseEnquiry(input);
  if (!parsed.ok) return parsed;
  const sender = hashSender(address);

  try {
    return await db.transaction(async (tx) => {
      // Parallel requests from one sender wait here, so each counts the others.
      await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${sender}))`);
      const [recent] = await tx
        .select({ total: count() })
        .from(enquiry)
        .where(
          and(
            eq(enquiry.sender, sender),
            gt(enquiry.createdAt, sql`now() - interval '1 hour'`),
          ),
        );
      if ((recent?.total ?? 0) >= ENQUIRIES_PER_HOUR) {
        return { ok: false, error: "tooManyEnquiries" } as const;
      }
      await tx.insert(enquiry).values({ ...parsed.value, sender });
      return { ok: true } as const;
    });
  } catch (error) {
    console.error("Enquiry command failed", error);
    return { ok: false, error: "failed" };
  }
}

export async function deleteEnquiry(input: unknown): Promise<CommandResult> {
  const id = parseEnquiryId(input);
  if (!id.ok) return id;

  try {
    await db.delete(enquiry).where(eq(enquiry.id, id.value.id));
    return { ok: true };
  } catch (error) {
    console.error("Enquiry command failed", error);
    return { ok: false, error: "failed" };
  }
}
