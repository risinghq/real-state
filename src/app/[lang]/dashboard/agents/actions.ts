"use server";

import { createAgent, deleteAgent, updateAgent } from "@/lib/agent-commands";
import { requireAdmin } from "@/lib/dal";
import { revalidatePublicPages } from "@/lib/revalidate";
import type { CommandResult } from "@/lib/staff-commands";

// Server Functions can be POSTed to directly, so each action checks the session
// before it reads its input. Only an admin changes who represents the site.

function done(result: CommandResult) {
  if (result.ok) revalidatePublicPages();
  return result;
}

export async function createAgentAction(
  input: unknown,
): Promise<CommandResult> {
  await requireAdmin();
  return done(await createAgent(input));
}

export async function updateAgentAction(
  input: unknown,
): Promise<CommandResult> {
  await requireAdmin();
  return done(await updateAgent(input));
}

export async function deleteAgentAction(
  input: unknown,
): Promise<CommandResult> {
  await requireAdmin();
  return done(await deleteAgent(input));
}
