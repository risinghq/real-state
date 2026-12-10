import { expect, test, type Page } from "@playwright/test";
import { Client } from "pg";

import { defaultLocale, fill, localePath } from "../src/i18n/config";
import en from "../src/i18n/en";
import es from "../src/i18n/es";
import { cronSecret, databaseUrl } from "./database";
import { startMailbox } from "./mail";

const t = { en, es }[defaultLocale];
const path = (to: string) => localePath(defaultLocale, to);
const email = "visitor@example.invalid";

let mailbox: Awaited<ReturnType<typeof startMailbox>>;

async function query(sql: string) {
  const client = new Client({ connectionString: databaseUrl });
  await client.connect();
  try {
    await client.query(sql);
  } finally {
    await client.end();
  }
}

test.beforeAll(async () => {
  mailbox = await startMailbox();
});

test.afterAll(async () => {
  mailbox.close();
  await query("DELETE FROM listing WHERE id = 'e2e-alert'");
});

async function signIn(page: Page) {
  const before = mailbox.sent.length;
  await page.goto(path("/account"));
  await page.getByLabel(t.account.email).fill(email);
  await page.getByRole("button", { name: t.account.send }).click();
  await expect.poll(() => mailbox.sent.length).toBe(before + 1);
  await page.goto(mailbox.link(email)!);
  await expect(
    page.getByRole("button", { name: t.account.signOut }),
  ).toBeVisible();
}

test("a visitor signs in, keeps favorites and gets alerts", async ({
  page,
  browser,
  request,
}) => {
  const cards = page.getByRole("article");

  // Saved before there is an account.
  await page.goto(path("/properties"));
  const heart = page.getByRole("button", {
    name: fill(t.favorites.save, { name: "Elite crest villas" }),
  });
  await heart.click();
  await expect(heart).toHaveAttribute("aria-pressed", "true");

  await signIn(page);
  const merged = page.waitForResponse((r) => r.request().method() === "POST");
  await page.goto(path("/favorites"));
  await merged;
  await expect(cards).toHaveCount(1);

  // Another device gets the account's list.
  const other = await browser.newContext({ locale: defaultLocale });
  const phone = await other.newPage();
  await signIn(phone);
  await phone.goto(path("/favorites"));
  await expect(phone.getByRole("article")).toContainText("Elite crest villas");
  await other.close();

  await page.goto(path("/properties?operation=sale"));
  await page.getByRole("button", { name: t.account.saveSearch }).click();
  await expect(page.getByText(t.account.searchSaved)).toBeVisible();

  await query(
    `INSERT INTO listing (id, slug, reference, name, operation, address,
       district, city, price, beds, baths, area, images, categories,
       created_at)
     VALUES ('e2e-alert', 'e2e-alert', 'E2E-ALERT', 'Casa del Aviso', 'sale',
       'Calle 1', 'Lince', 'Lima', 100000, 2, 1, 90,
       '{/images/properties/property1/property1.jpg}', '{residential}',
       (now() at time zone 'utc') + interval '1 minute')`,
  );
  expect((await request.get("/api/alerts/send")).status()).toBe(401);
  const run = await request.get("/api/alerts/send", {
    headers: { authorization: `Bearer ${cronSecret}` },
  });
  expect(await run.json()).toEqual({ sent: 1, failed: 0 });
  expect(mailbox.sent.at(-1)?.text).toContain("Casa del Aviso");

  // Signing out takes the account's list off this browser.
  await page.goto(path("/account"));
  await page.getByRole("button", { name: t.account.signOut }).click();
  await expect(page.getByLabel(t.account.email)).toBeVisible();
  await page.goto(path("/favorites"));
  await expect(page.getByText(t.favorites.empty)).toBeVisible();

  // The link in the alert stops it without a session.
  await page.goto(mailbox.link(email)!);
  await page.getByRole("button", { name: t.unsubscribe.confirm }).click();
  await expect(page.getByText(t.unsubscribe.done)).toBeVisible();
  await signIn(page);
  await expect(page.getByText(t.account.noSearches)).toBeVisible();
});
