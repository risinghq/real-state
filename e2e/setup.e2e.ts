import { expect, test as setup } from "@playwright/test";

import { defaultLocale, localePath } from "../src/i18n/config";
import en from "../src/i18n/en";
import es from "../src/i18n/es";
import { admin, adminState, company } from "./database";

const t = { en, es }[defaultLocale];

setup(
  "a new admin sets up the company, then uses the dashboard",
  async ({ page }) => {
    await page.goto(localePath(defaultLocale, "/signin"));
    await page.getByLabel(t.signIn.email).fill(admin.email);
    await page.getByLabel(t.signIn.password).fill(admin.password);
    await page.getByRole("button", { name: t.signIn.submit }).click();

    // The dashboard waits until the company is saved.
    await expect(page).toHaveURL(/\/setup$/);
    await page.getByLabel(t.company.name).fill(company.name);
    await page.getByLabel(t.company.phone).fill(company.phone);
    await page.getByLabel(t.company.email).fill(company.email);
    await page.getByLabel(t.company.address).fill(company.address);
    await page.getByRole("button", { name: t.company.save }).click();
    await expect(page).toHaveURL(/\/dashboard$/);

    await page.goto(localePath(defaultLocale, "/contactus"));
    const main = page.getByRole("main");
    await expect(main.getByText(company.phone)).toBeVisible();
    await expect(main.getByText(company.address)).toBeVisible();

    await page.context().storageState({ path: adminState });
  },
);
