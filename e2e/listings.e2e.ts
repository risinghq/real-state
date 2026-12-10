import { expect, test } from "@playwright/test";

import { defaultLocale, localePath } from "../src/i18n/config";

// The sample listing HM-008 comes from the migrations.
test("a visitor opens a listing from the properties page", async ({ page }) => {
  await page.goto(localePath(defaultLocale, "/properties"));
  await page.getByRole("link", { name: /Elite crest villas/i }).click();

  await expect(page).toHaveURL(/\/properties\/elite-crest-villas$/);
  await expect(
    page.getByRole("heading", { level: 1, name: /Elite crest villas/i }),
  ).toBeVisible();
  await expect(page.getByText("HM-008")).toBeVisible();
});

test("an unknown listing is a 404", async ({ page }) => {
  const response = await page.goto(
    localePath(defaultLocale, "/properties/no-such-listing"),
  );
  expect(response?.status()).toBe(404);
});
