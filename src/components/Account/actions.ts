"use server";

import { revalidatePath } from "next/cache";

import { getSession } from "@/lib/dal";
import { deleteSavedSearch, saveSearch } from "@/lib/saved-searches";
import type { CommandResult } from "@/lib/staff-commands";

export async function saveSearchAction(input: unknown): Promise<CommandResult> {
  const session = await getSession();
  if (!session) return { ok: false, error: "signInRequired" };
  return saveSearch(session.user.id, input);
}

export async function deleteSearchAction(form: FormData): Promise<void> {
  const session = await getSession();
  const id = form.get("id");
  if (!session || typeof id !== "string") return;
  await deleteSavedSearch(session.user.id, id);
  revalidatePath("/[lang]/account", "page");
}
