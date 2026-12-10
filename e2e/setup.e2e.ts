import { expect, test as setup } from "@playwright/test";

import { defaultLocale, localePath } from "../src/i18n/config";
import en from "../src/i18n/en";
import es from "../src/i18n/es";
import { admin, adminState, resetStaff } from "./database";

const t = { en, es }[defaultLocale];

setup("an admin signs in and reaches the dashboard", async ({ page }) => {
  await resetStaff();

  await page.goto(localePath(defaultLocale, "/signin"));
  await page.getByLabel(t.signIn.email).fill(admin.email);
  await page.getByLabel(t.signIn.password).fill(admin.password);
  await page.getByRole("button", { name: t.signIn.submit }).click();
  await expect(page).toHaveURL(/\/dashboard$/);

  await page.context().storageState({ path: adminState });
});
