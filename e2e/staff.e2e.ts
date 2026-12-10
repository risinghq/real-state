import { expect, test, type Page } from "@playwright/test";

import { defaultLocale, fill, localePath } from "../src/i18n/config";
import en from "../src/i18n/en";
import es from "../src/i18n/es";
import { adminState, STAFF } from "./database";

const t = { en, es }[defaultLocale].staff;
const staffPath = (query = "") =>
  localePath(defaultLocale, `/dashboard/staff${query}`);
const rows = (page: Page) => page.locator("tbody tr");
const emails = (page: Page) =>
  page.locator("tbody tr td:nth-child(2)").allTextContents();
const summary = (page: number) =>
  fill(t.summary, { page, pageCount: 3, total: STAFF });

test.describe("signed in as an admin", () => {
  test.use({ storageState: adminState });

  test("the paging links walk every member once", async ({ page }) => {
    await page.goto(staffPath());
    const next = page.getByRole("link", { name: t.next });
    const read = async (number: number, size: number) => {
      await expect(page.getByText(summary(number))).toBeVisible();
      await expect(rows(page)).toHaveCount(size);
      return emails(page);
    };
    const first = await read(1, 50);
    await next.click();
    const second = await read(2, 50);
    await next.click();
    const third = await read(3, 20);
    expect(new Set([...first, ...second, ...third]).size).toBe(STAFF);
    await expect(page.getByRole("link", { name: t.next })).toBeHidden();
  });

  test("banning a member updates the page and survives a reload", async ({
    page,
  }) => {
    await page.goto(staffPath("?page=3"));
    const row = rows(page).last();
    page.on("dialog", (dialog) => dialog.accept("test"));
    await row.getByRole("button", { name: t.ban, exact: true }).click();
    await expect(row.getByRole("button", { name: t.unban })).toBeVisible();

    await page.reload();
    await expect(row.getByRole("cell", { name: t.banned })).toBeVisible();
  });

  test("a page past the end links back to the first", async ({ page }) => {
    await page.goto(staffPath("?page=4"));
    await expect(rows(page)).toHaveCount(0);
    await page.getByRole("link", { name: t.firstPage }).click();
    await expect(page.getByText(summary(1))).toBeVisible();
  });
});

test("a visitor is sent from the staff page to sign-in", async ({ page }) => {
  await page.goto(staffPath());
  await expect(page).toHaveURL(/\/signin$/);
});
