import { expect, test, type Page } from "@playwright/test";

import { defaultLocale, fill, localePath, locales } from "../src/i18n/config";
import en from "../src/i18n/en";
import es from "../src/i18n/es";
import { formatPrice } from "../src/i18n/format";
import { site } from "../src/site.config";
import { adminState, unplacedListing } from "./database";

const t = { en, es }[defaultLocale];
const path = (to: string) => localePath(defaultLocale, to);

// The page names the image by its public address. The test reads the same path
// from the server it runs.
async function shareImage(page: Page) {
  const address = await page
    .locator("meta[property='og:image']")
    .getAttribute("content");
  const { pathname, search } = new URL(address ?? "");
  const response = await page.request.get(pathname + search);
  expect(response.headers()["content-type"]).toBe("image/jpeg");
  return { url: pathname + search, body: await response.body() };
}

test.describe("signed in as an admin", () => {
  test.use({ storageState: adminState });

  test("a saved listing reaches the prerendered public pages", async ({
    page,
  }) => {
    const name = "Casa del Parque";
    const publicPath = path("/properties/casa-del-parque");
    const card = page.getByRole("link", { name });
    const price = (amount: number) =>
      page.getByText(formatPrice(defaultLocale, amount)).first();
    const save = page.getByRole("button", { name: t.editor.save });

    await page.goto(path("/properties"));
    await expect(card).toHaveCount(0);

    await page.goto(path("/dashboard/listings"));
    await page.getByRole("link", { name: t.editor.add }).click();
    const field = (label: string) => page.getByLabel(label, { exact: true });
    await field(t.editor.name).fill(name);
    await field(t.editor.reference).fill("E2E-001");
    await field(t.editor.address).fill("Calle Uno 1");
    await field(t.editor.district).fill("Miraflores");
    await field(t.editor.city).fill("Lima");
    await field(t.editor.position).fill("-12.1211, -77.0297");
    await field(t.editor.price).fill("100000");
    await field(t.editor.area).fill("120");
    await field(t.editor.beds).fill("3");
    await field(t.editor.baths).fill("2");
    await page
      .getByRole("combobox", { name: t.editor.energyConsumption })
      .selectOption("C");
    await page
      .getByLabel(fill(t.editor.images, { max: 20 }))
      .fill("/images/properties/property1/property1.jpg");
    await field(t.editor.fees).fill("250");
    await field(t.editor.floorPlan).fill("/images/properties/floor-plan.webp");
    await field(t.editor.video).fill("https://video.example/1");
    await save.click();
    await expect(
      page.getByRole("cell", { name: "E2E-001", exact: true }),
    ).toBeVisible();

    await page.goto(path("/properties"));
    await card.click();
    await expect(price(100_000)).toBeVisible();
    const firstImage = await shareImage(page);
    await expect(
      page.getByText(fill(t.property.energyConsumption, { rating: "C" })),
    ).toBeVisible();
    await expect(
      page.getByText(
        fill(t.property.fees, { price: formatPrice(defaultLocale, 250) }),
      ),
    ).toBeVisible();
    await expect(
      page.getByRole("img", { name: fill(t.property.floorPlanAlt, { name }) }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: t.property.media.video.link }),
    ).toHaveAttribute("href", "https://video.example/1");

    await page.goto(path("/dashboard/listings"));
    await page.getByRole("link", { name: `${t.editor.edit} E2E-001` }).click();
    await field(t.editor.price).fill("125000");
    await field(t.editor.video).fill("https://youtu.be/aqz-KE_bpKQ");
    await save.click();
    await expect(page).toHaveURL(/\/dashboard\/listings$/);
    await page.goto(publicPath);
    await expect(price(125_000)).toBeVisible();
    await page.route("https://www.youtube-nocookie.com/**", (route) =>
      route.fulfill({ contentType: "text/html", body: "<p>Player</p>" }),
    );
    const { title, show } = t.property.media.video;
    await expect(page.getByRole("heading", { name: title })).toBeVisible();
    await expect(page.locator("iframe")).toHaveCount(0);
    await page.getByRole("button", { name: show }).click();
    await expect(page.frameLocator("iframe").getByText("Player")).toBeVisible();
    // The price is drawn on the image, so chat apps need a new address too.
    const secondImage = await shareImage(page);
    expect(secondImage.url).not.toBe(firstImage.url);
    expect(secondImage.body.equals(firstImage.body)).toBe(false);

    await page.goto(path("/dashboard/listings"));
    await page.getByRole("link", { name: `${t.editor.edit} E2E-001` }).click();
    page.once("dialog", (dialog) => void dialog.accept());
    await page.getByRole("button", { name: t.editor.delete }).click();
    await expect(page).toHaveURL(/\/dashboard\/listings$/);
    expect((await page.goto(publicPath))?.status()).toBe(404);
  });

  test("a new agent appears on the listing they are given", async ({
    page,
  }) => {
    const name = "Rosa Vega";
    const listing = path("/properties/elite-crest-villas");
    const save = page.getByRole("button", { name: t.editor.save });
    const edit = (what: string) =>
      page.getByRole("link", { name: `${t.editor.edit} ${what}` }).click();

    await page.goto(path("/dashboard/agents"));
    await page.getByRole("link", { name: t.agentEditor.add }).click();
    await page.getByLabel(t.editor.name, { exact: true }).fill(name);
    await page
      .getByLabel(t.agentEditor.phone, { exact: true })
      .fill("+51 999 555 666");
    await page.getByLabel(t.agentEditor.whatsapp).fill("+51 999 555 666");
    await save.click();
    await expect(page).toHaveURL(/\/dashboard\/agents$/);

    await page.goto(path("/dashboard/listings"));
    await edit("HM-008");
    const agent = page.getByRole("combobox", { name: t.editor.agent });
    const previous = await agent.inputValue();
    await agent.selectOption(name);
    await save.click();
    await expect(page).toHaveURL(/\/dashboard\/listings$/);

    await page.goto(listing);
    await expect(
      page.getByRole("link", { name: t.property.whatsapp }),
    ).toHaveAttribute("href", /wa\.me\/51999555666/);
    await page.getByRole("link", { name }).click();
    await expect(page).toHaveURL(/\/agents\/rosa-vega$/);
    await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();
    await expect(page.getByRole("article")).toHaveCount(1);

    await page.goto(path("/dashboard/agents"));
    await edit(name);
    page.once("dialog", (dialog) => void dialog.accept());
    await page.getByRole("button", { name: t.editor.delete }).click();
    await expect(page).toHaveURL(/\/dashboard\/agents$/);
    await page.goto(listing);
    await expect(page.getByRole("link", { name })).toHaveCount(0);

    // The tests after this one read the sample listing.
    await page.goto(path("/dashboard/listings"));
    await edit("HM-008");
    await agent.selectOption(previous);
    await save.click();
    await expect(page).toHaveURL(/\/dashboard\/listings$/);
  });
});

// The sample listing HM-008 comes from the migrations.
test("a visitor opens a listing from the properties page", async ({ page }) => {
  await page.goto(localePath(defaultLocale, "/properties"));
  await page.getByRole("link", { name: /Elite crest villas/i }).click();

  await expect(page).toHaveURL(/\/properties\/elite-crest-villas$/);
  await expect(
    page.getByRole("heading", { level: 1, name: /Elite crest villas/i }),
  ).toBeVisible();
  // The enquiry form below names the reference too.
  await expect(page.getByText(/Ref\. HM-008/)).toBeVisible();
});

test("search engines and link previews can read a listing", async ({
  page,
}) => {
  const listing = "/properties/elite-crest-villas";
  await page.goto(path(listing));

  await expect(page.locator("link[rel=canonical]")).toHaveAttribute(
    "href",
    new URL(path(listing), site.url).href,
  );
  await Promise.all(
    locales.map((locale) =>
      expect(
        page.locator(`link[rel=alternate][hreflang=${locale}]`),
      ).toHaveAttribute(
        "href",
        new URL(localePath(locale, listing), site.url).href,
      ),
    ),
  );
  await shareImage(page);

  const data = page.locator("script[type='application/ld+json']");
  expect(JSON.parse((await data.textContent()) ?? "")).toMatchObject({
    "@type": "RealEstateListing",
    url: new URL(path(listing), site.url).href,
    offers: { availability: "https://schema.org/InStock" },
  });
});

test("a visitor looks through every photo with the keyboard", async ({
  page,
}) => {
  await page.goto(path("/properties/elite-crest-villas"));
  const viewer = page.getByRole("dialog");
  const position = (number: number) =>
    viewer.getByText(fill(t.property.gallery.position, { number, count: 4 }));
  const thirdPhoto = page.getByRole("button", {
    name: /3 .*Elite crest villas/i,
  });

  await thirdPhoto.click();
  await expect(position(3)).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(position(4)).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(position(1)).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(viewer).toHaveCount(0);
  await expect(thirdPhoto).toBeFocused();
});

test("the search on the home page opens the matching results", async ({
  page,
}) => {
  await page.goto(path(""));
  await page.getByText(t.home.heroOperation.rent, { exact: true }).click();
  await page.getByLabel(t.home.heroWhere).fill("Miraflores");
  await page.getByRole("button", { name: t.home.heroSearch }).click();
  await expect(page).toHaveURL(/properties\?operation=rent&q=Miraflores$/);
  await expect(page.getByLabel(t.search.label, { exact: true })).toHaveValue(
    "Miraflores",
  );
});

test("a visitor's enquiry about a listing reaches the dashboard", async ({
  page,
  browser,
}) => {
  await page.goto(path("/properties/elite-crest-villas"));
  const field = (label: string) => page.getByLabel(label, { exact: true });
  await field(t.contact.name).fill("Ana Ruiz");
  await field(t.contact.phone).fill("+51 999 111 222");
  await field(t.contact.email).fill("ana@example.invalid");
  await expect(field(t.contact.message)).toHaveValue(/HM-008/);
  await field(t.contact.visitDate).fill("2099-03-02");
  await page.getByRole("button", { name: t.contact.send }).click();
  await expect(page.getByRole("status")).toHaveText(t.contact.sent);

  const staff = await (
    await browser.newContext({ storageState: adminState })
  ).newPage();
  await staff.goto(path("/dashboard/enquiries"));
  const enquiry = staff.getByRole("listitem").filter({ hasText: "Ana Ruiz" });
  await expect(enquiry).toContainText("HM-008");
  await expect(enquiry).toContainText(/2099/);

  staff.once("dialog", (dialog) => void dialog.accept());
  await enquiry
    .getByRole("button", { name: `${t.enquiries.delete} Ana Ruiz` })
    .click();
  await expect(staff.getByText(t.enquiries.empty)).toBeVisible();
});

test("an owner's valuation request reaches the dashboard with the property", async ({
  page,
  browser,
}) => {
  await page.goto(path("/sell"));
  const field = (label: string) => page.getByLabel(label, { exact: true });
  await field(t.valuation.address).fill("Av. Larco 345, Miraflores, Lima");
  await field(t.valuation.type).selectOption(t.valuation.types.apartment);
  await field(t.valuation.area).fill("85");
  await field(t.contact.name).fill("Rosa Díaz");
  await field(t.contact.phone).fill("+51 999 333 444");
  await page.getByRole("button", { name: t.valuation.submit }).click();
  await expect(page.getByRole("status")).toHaveText(t.valuation.sent);

  const staff = await (
    await browser.newContext({ storageState: adminState })
  ).newPage();
  await staff.goto(path("/dashboard/enquiries"));
  const enquiry = staff.getByRole("listitem").filter({ hasText: "Rosa Díaz" });
  await expect(enquiry).toContainText(t.enquiries.valuation);
  await expect(enquiry).toContainText(
    `${t.valuation.types.apartment} · Av. Larco 345, Miraflores, Lima · 85 m²`,
  );
  staff.once("dialog", (dialog) => void dialog.accept());
  await enquiry
    .getByRole("button", { name: `${t.enquiries.delete} Rosa Díaz` })
    .click();
  await expect(staff.getByText(t.enquiries.empty)).toBeVisible();
});

test("a visitor's filters narrow the list and stay in the address", async ({
  page,
}) => {
  await page.goto(path("/properties"));
  const cards = page.getByRole("article");
  const search = page.getByRole("searchbox", { name: t.search.label });
  await expect(cards.first()).toBeVisible();
  const all = await cards.count();

  await search.pressSequentially("hm-008");
  await expect(cards).toHaveCount(1);
  await expect(page).toHaveURL(/\?q=hm-008$/);

  // The search survives a visit to the listing and back.
  await page.getByRole("link", { name: /Elite crest villas/i }).click();
  await expect(page).toHaveURL(/\/properties\/elite-crest-villas$/);
  await page.goBack();
  await expect(search).toHaveValue("hm-008");
  await expect(cards).toHaveCount(1);

  await page.getByRole("button", { name: t.search.clear }).click();
  await expect(cards).toHaveCount(all);
  await expect(page).toHaveURL(/\/properties$/);

  // A shared address opens filtered.
  await page.goto(path("/properties?operation=rent"));
  await expect(
    page.getByRole("combobox", { name: t.search.operation }),
  ).toHaveValue("rent");
  await expect(
    cards.filter({ hasText: t.property.operation.sale }),
  ).toHaveCount(0);

  // The price can be filtered once the operation settles its currency, and the
  // button counts what the closed panel hides.
  const more = page.getByRole("button", {
    name: new RegExp(`^${t.search.more}`),
  });
  const priceFrom = page.getByRole("spinbutton", {
    name: fill(t.search.minPrice, { currency: "PEN" }),
  });
  await expect(priceFrom).toBeHidden();
  await more.click();
  await priceFrom.fill("1");
  await more.click();
  await expect(priceFrom).toBeHidden();
  await expect(more).toHaveText(fill(t.search.moreSet, { count: "1" }));
  await page.goto(path("/properties?operation=rent"));

  // An order is kept in the address and is not a filter to clear.
  const sort = page.getByRole("combobox", { name: t.search.sort });
  const first = cards.first();
  await sort.selectOption("price-desc");
  const dearest = await first.innerText();
  await sort.selectOption("price");
  await expect(first).not.toHaveText(dearest, { useInnerText: true });
  await expect(page).toHaveURL(/operation=rent&sort=price$/);
  await page.getByRole("button", { name: t.search.clear }).click();
  await expect(page).toHaveURL(/\/properties\?sort=price$/);
  await expect(sort).toHaveValue("");
});

test("a visitor finds a listing on the map", async ({ page }) => {
  await page.route("https://tiles.openfreemap.org/**", (route) =>
    route.fulfill({ json: { version: 8, sources: {}, layers: [] } }),
  );
  const cards = page.getByRole("article");
  const marker = page.getByRole("button", { name: /^Elite crest villas, / });

  await page.goto(path("/properties"));
  await page.getByRole("button", { name: t.search.showMap }).click();
  await expect(page.getByText(t.search.map.pick)).toBeVisible();
  await expect(cards).toHaveCount(0);

  await page
    .getByRole("searchbox", { name: t.search.label })
    .pressSequentially("hm-008");
  await expect(page).toHaveURL(/q=hm-008&view=map$/);
  await marker.press("Enter");
  await expect(cards).toHaveCount(1);
  await expect(marker).toBeFocused();
  await expect(marker).toHaveAttribute("aria-pressed", "true");

  await page.reload();
  await expect(marker).toBeVisible();
  await page.getByRole("button", { name: t.search.showList }).click();
  await expect(cards).toHaveCount(1);
  await expect(page).toHaveURL(/\?q=hm-008$/);
});

test("a visitor's favorites survive a reload", async ({ page }) => {
  const heart = page.getByRole("button", {
    name: fill(t.favorites.save, { name: "Elite crest villas" }),
  });
  const cards = page.getByRole("article");

  await page.goto(path("/favorites"));
  await expect(page.getByText(t.favorites.empty)).toBeVisible();

  await page.goto(path("/properties"));
  await heart.click();
  await expect(heart).toHaveAttribute("aria-pressed", "true");

  await page.goto(path("/properties/elite-crest-villas"));
  await expect(
    page.getByRole("button", { name: t.favorites.add }),
  ).toHaveAttribute("aria-pressed", "true");

  await page.goto(path("/favorites"));
  await page.reload();
  await expect(cards).toHaveCount(1);
  await expect(cards).toContainText("Elite crest villas");

  await heart.click();
  await expect(page.getByText(t.favorites.empty)).toBeVisible();
});

test("a listing with a position shows it on a map", async ({ page }) => {
  await page.route("https://tiles.openfreemap.org/**", (route) =>
    route.fulfill({ json: { version: 8, sources: {}, layers: [] } }),
  );
  await page.goto(path("/properties/elite-crest-villas"));
  await page
    .getByRole("heading", { name: t.property.locationTitle })
    .scrollIntoViewIfNeeded();

  await expect(
    page.getByRole("region", {
      name: new RegExp(`^${fill(t.property.map, { address: "" })}`),
    }),
  ).toBeVisible();
  await page.getByRole("button", { name: t.map.zoomIn }).click();
  await expect(
    page.getByRole("link", {
      name: fill(t.property.openMap, { name: "Waze" }),
    }),
  ).toHaveAttribute("href", /ll=-?\d+\.\d+%2C-?\d+/);
});

test("Google Maps loads only when the visitor asks for it", async ({
  page,
}) => {
  await page.goto(path(`/properties/${unplacedListing}`));
  const map = page.locator('iframe[src*="google.com/maps"]');
  await expect(
    page.getByRole("button", { name: t.property.showMap }),
  ).toBeVisible();
  await expect(map).toHaveCount(0);

  await page.getByRole("button", { name: t.property.showMap }).click();
  await expect(map).toHaveCount(1);

  await page.getByRole("link", { name: t.contact.privacyLink }).click();
  await expect(
    page.getByRole("heading", { level: 1, name: t.privacy.title }),
  ).toBeVisible();
});

test("an unknown listing is a 404", async ({ page }) => {
  const response = await page.goto(
    localePath(defaultLocale, "/properties/no-such-listing"),
  );
  expect(response?.status()).toBe(404);
});
