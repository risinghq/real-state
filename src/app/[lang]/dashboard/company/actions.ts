"use server";

import { saveCompany } from "@/lib/company-commands";
import { requireAdmin } from "@/lib/dal";
import { revalidatePublicPages } from "@/lib/revalidate";
import type { CommandResult } from "@/lib/staff-commands";

// A Server Function can be POSTed to directly, so it checks the session before
// it reads its input.
export async function saveCompanyAction(
  input: unknown,
): Promise<CommandResult> {
  await requireAdmin();
  const result = await saveCompany(input);
  if (result.ok) revalidatePublicPages();
  return result;
}
