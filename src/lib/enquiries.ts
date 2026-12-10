import "server-only";
import { desc } from "drizzle-orm";

import { db } from "@/db";
import { enquiry } from "@/db/schema";

// The dashboard shows the latest ones; older rows stay in the table.
export const SHOWN_ENQUIRIES = 200;

export function listEnquiries() {
  return db
    .select()
    .from(enquiry)
    .orderBy(desc(enquiry.createdAt))
    .limit(SHOWN_ENQUIRIES);
}
