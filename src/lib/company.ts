import { cache } from "react";

import { db } from "@/db";
import { company, type Company } from "@/db/schema";
import { servesWithoutDatabase } from "@/lib/env";
import { site } from "@/site.config";

// The sign-in mail reads the company, and scripts/seed-admin.ts loads that
// module outside Next, so this file cannot import "server-only".

// Undefined until an admin fills in the setup page.
export const getSavedCompany = cache(async (): Promise<Company | undefined> => {
  if (servesWithoutDatabase(process.env)) return undefined;
  const [saved] = await db.select().from(company).limit(1);
  return saved;
});

export const getCompany = async (): Promise<Company> =>
  (await getSavedCompany()) ?? site.sampleCompany;
