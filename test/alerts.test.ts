import { afterAll, describe, expect, test } from "bun:test";

import { like } from "drizzle-orm";

import * as schema from "@/db/schema";
import { sendAlerts, unsubscribe, unsubscribeToken } from "@/lib/alerts";
import type { Mail } from "@/lib/mail";
import { listSavedSearches, saveSearch } from "@/lib/saved-searches";

import { createUserDirectly, database } from "./harness";

// A visitor watching one district, and a listing added there afterwards.
async function watcher(district: string) {
  const account = await createUserDirectly("agent");
  await saveSearch(account.id, { query: `district=${district}`, locale: "es" });
  const [saved] = await listSavedSearches(account.id);
  await database.insert(schema.listing).values({
    slug: district,
    reference: district,
    name: `Casa en ${district}`,
    operation: "sale",
    address: "Calle 1",
    district,
    city: "Lima",
    price: 100_000,
    beds: 2,
    baths: 1,
    area: 90,
    images: ["/cover.jpg"],
    categories: ["residential"],
    createdAt: new Date(saved.notifiedAt.getTime() + 1000),
  });
  return account;
}

async function run(email: string, fail = false) {
  const mails: Mail[] = [];
  await sendAlerts(async (mail) => {
    if (mail.to !== email) return;
    if (fail) throw new Error("refused");
    mails.push(mail);
  });
  return mails;
}

afterAll(async () => {
  await database
    .delete(schema.listing)
    .where(like(schema.listing.slug, "alerta-%"));
});

describe("search alerts", () => {
  test("a new match is mailed once, in the search's language", async () => {
    const { email } = await watcher("alerta-una");

    const [mail] = await run(email);

    expect(mail?.subject).toContain("Propiedades nuevas");
    expect(mail?.text).toContain("Casa en alerta-una");
    expect(mail?.headers?.["List-Unsubscribe"]).toContain(
      "/api/alerts/unsubscribe?token=",
    );
    expect(await run(email)).toEqual([]);
  });

  test("a refused email is tried again", async () => {
    const { email } = await watcher("alerta-falla");

    await run(email, true);

    expect(await run(email)).toHaveLength(1);
  });

  test("the unsubscribe token stops that visitor's alerts only", async () => {
    const first = await watcher("alerta-fin");
    const second = await watcher("alerta-sigue");

    expect(await unsubscribe(`${first.id}.forged`)).toBe(false);
    expect(await unsubscribe(unsubscribeToken(first.id))).toBe(true);

    expect(await listSavedSearches(first.id)).toEqual([]);
    expect(await listSavedSearches(second.id)).toHaveLength(1);
  });
});
