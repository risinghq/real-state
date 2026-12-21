import "server-only";
import { eq } from "drizzle-orm";

import { db } from "@/db";
import { brokenConstraint } from "@/db/constraint";
import { agent, type AgentInput } from "@/db/schema";
import type { ErrorCode } from "@/lib/errors";
import { slugify } from "@/lib/slug";
import type { CommandResult } from "@/lib/staff-commands";
import { parseAgent, parseAgentId } from "@/lib/validation";

// The writes of agents. getAgents() in agents.ts is the read.

function failure(error: unknown): { ok: false; error: ErrorCode } {
  console.error("Agent command failed", error);
  return { ok: false, error: "failed" };
}

// The slug is the agent's public address, so it is set once.
async function insert(value: AgentInput) {
  const slug = slugify(value.name) || "agent";
  try {
    await db.insert(agent).values({ ...value, slug });
  } catch (error) {
    if (brokenConstraint(error) !== "agent_slug_unique") throw error;
    const suffix = crypto.randomUUID().slice(0, 8);
    await db.insert(agent).values({ ...value, slug: `${slug}-${suffix}` });
  }
}

export async function createAgent(input: unknown): Promise<CommandResult> {
  const parsed = parseAgent(input);
  if (!parsed.ok) return parsed;

  try {
    await insert(parsed.value);
    return { ok: true };
  } catch (error) {
    return failure(error);
  }
}

export async function updateAgent(input: unknown): Promise<CommandResult> {
  const id = parseAgentId(input);
  if (!id.ok) return id;
  const parsed = parseAgent(input);
  if (!parsed.ok) return parsed;

  try {
    const updated = await db
      .update(agent)
      .set(parsed.value)
      .where(eq(agent.id, id.value.id))
      .returning({ id: agent.id });
    return updated.length ? { ok: true } : { ok: false, error: "agentGone" };
  } catch (error) {
    return failure(error);
  }
}

// The agent's listings stay and show the contacts of the site.
export async function deleteAgent(input: unknown): Promise<CommandResult> {
  const id = parseAgentId(input);
  if (!id.ok) return id;

  try {
    const deleted = await db
      .delete(agent)
      .where(eq(agent.id, id.value.id))
      .returning({ id: agent.id });
    return deleted.length ? { ok: true } : { ok: false, error: "agentGone" };
  } catch (error) {
    return failure(error);
  }
}
