import "server-only";
import { asc } from "drizzle-orm";
import { cache } from "react";

import { db } from "@/db";
import { agent, type Agent } from "@/db/schema";
import { servesWithoutDatabase } from "@/lib/env";

// The one read of agents, by name.
export const getAgents = cache(async (): Promise<Agent[]> => {
  if (servesWithoutDatabase(process.env)) return [];
  return db.select().from(agent).orderBy(asc(agent.name), asc(agent.id));
});

export async function getAgent(slug: string): Promise<Agent | undefined> {
  return (await getAgents()).find((item) => item.slug === slug);
}

export async function getAgentById(
  id: string | null,
): Promise<Agent | undefined> {
  return id ? (await getAgents()).find((item) => item.id === id) : undefined;
}
