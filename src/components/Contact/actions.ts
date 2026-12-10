"use server";

import { headers } from "next/headers";

import { createEnquiry } from "@/lib/enquiry-commands";
import type { CommandResult } from "@/lib/staff-commands";
import { isRecord } from "@/lib/validation";

// A public action: the command validates and limits what it stores.
export async function sendEnquiryAction(
  input: unknown,
): Promise<CommandResult> {
  // People never see the "website" field, so only a bot fills it.
  if (isRecord(input) && input.website) return { ok: true };

  // Next and Vercel set this header. The first address is the visitor's.
  const forwarded = (await headers()).get("x-forwarded-for") ?? "";
  return createEnquiry(input, forwarded.split(",")[0]?.trim() ?? "");
}
