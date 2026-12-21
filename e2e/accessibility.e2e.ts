import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const paths = [
  "/es",
  "/es/properties",
  "/es/properties?view=map",
  "/es/properties/elite-crest-villas",
  "/es/agents/sam-marsh",
  "/es/contactus",
  "/es/sell",
  "/es/blogs",
  "/es/signin",
];

async function violations(page: Page, theme: string): Promise<string[]> {
  await page.evaluate(
    (dark) => document.documentElement.classList.toggle("dark", dark),
    theme === "dark",
  );
  // A colour that is still changing would be measured halfway.
  await page.evaluate(() =>
    Promise.all(document.getAnimations().map(({ finished }) => finished)),
  );
  const axe = new AxeBuilder({ page }).withTags([
    "wcag2a",
    "wcag2aa",
    "wcag21a",
    "wcag21aa",
  ]);
  // Axe misses the hero gradient behind the home page header and compares its
  // text with the page. The other pages cover the header.
  if (page.url().endsWith("/es")) axe.exclude("header");
  const results = await axe.analyze();
  return results.violations.flatMap(({ id, help, nodes }) =>
    nodes.map(
      ({ any, target }) =>
        `${theme} ${page.url()} ${id} ${target.join(" ")}: ${any[0]?.message ?? help}`,
    ),
  );
}

test("public pages meet WCAG AA in both themes", async ({ browser }) => {
  const found = await Promise.all(
    paths.map(async (path) => {
      const context = await browser.newContext({ reducedMotion: "reduce" });
      const page = await context.newPage();
      await page.goto(path);
      const light = await violations(page, "light");
      const dark = await violations(page, "dark");
      await context.close();
      return light.concat(dark);
    }),
  );
  expect(found.flat()).toEqual([]);
});
