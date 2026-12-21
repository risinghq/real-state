import { afterEach, describe, expect, test } from "bun:test";

import { eq, like, not } from "drizzle-orm";

import * as schema from "@/db/schema";
import { createAgent, deleteAgent, updateAgent } from "@/lib/agent-commands";
import type { ErrorCode } from "@/lib/errors";

import { database } from "./harness";

const fields = {
  name: " Inés Ñahui ",
  phone: "+51 999 111 222",
  whatsapp: "",
  photo: "",
  description: { es: " Vende casas. ", en: "" },
};

const samples = like(schema.agent.id, "sample-%");
const created = () => database.select().from(schema.agent).where(not(samples));

// The database is shared with the other test files.
afterEach(async () => {
  await database.delete(schema.agent).where(not(samples));
});

describe("agent commands", () => {
  test("an agent keeps the first address and no two share one", async () => {
    expect(await createAgent(fields)).toEqual({ ok: true });
    const [first] = await created();
    expect(first).toMatchObject({
      name: "Inés Ñahui",
      slug: "ines-nahui",
      whatsapp: null,
      photo: null,
      description: { es: "Vende casas." },
    });

    await updateAgent({ ...fields, id: first.id, name: "Inés Rojas" });
    expect(await created()).toMatchObject([
      { name: "Inés Rojas", slug: "ines-nahui" },
    ]);

    expect(await createAgent(fields)).toEqual({ ok: true });
    const second = (await created()).find(({ id }) => id !== first.id);
    expect(second?.slug).toMatch(/^ines-nahui-[0-9a-f]{8}$/);
  });

  test.each<[object, ErrorCode]>([
    [{ name: " " }, "invalidName"],
    [{ phone: "call me" }, "invalidPhone"],
    [{ whatsapp: "call me" }, "invalidWhatsapp"],
    [{ photo: "https://other.example/a.jpg" }, "invalidPhoto"],
    [{ description: { fr: "Une agente." } }, "invalidDescription"],
  ])("refuses %j", async (change, error) => {
    expect(await createAgent({ ...fields, ...change })).toEqual({
      ok: false,
      error,
    });
    expect(await created()).toEqual([]);
  });

  test("a deleted agent's listings stay, with no agent", async () => {
    await createAgent(fields);
    const [{ id }] = await created();
    const sample = eq(schema.listing.id, "sample-hm-001");
    const [before] = await database.select().from(schema.listing).where(sample);
    await database.update(schema.listing).set({ agentId: id }).where(sample);

    expect(await deleteAgent({ id })).toEqual({ ok: true });
    const [after] = await database.select().from(schema.listing).where(sample);
    expect(after.agentId).toBeNull();
    await database
      .update(schema.listing)
      .set({ agentId: before.agentId })
      .where(sample);

    const gone = { ok: false as const, error: "agentGone" as const };
    expect(await deleteAgent({ id })).toEqual(gone);
    expect(await updateAgent({ ...fields, id })).toEqual(gone);
  });
});
