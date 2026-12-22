# Customization

## Company details

The first admin fills in the company at `/setup`, which opens at the first
sign-in. The dashboard stays closed to them until it is saved. Later changes go
through **Company** in the dashboard, for admins only.

| Detail                      | Where it shows                                           |
| --------------------------- | -------------------------------------------------------- |
| Name, phone, email, address | Public pages, emails, share images, and search results.  |
| WhatsApp                    | Footer, and listings whose agent has no number.          |
| Logos                       | Header and sign-in. Without one, the name shows instead. |
| Legal details               | Footer and privacy page. A blank detail is not shown.    |
| Social networks             | Footer. Only the networks with a link are shown.         |

The details live in the `company` table. Until the first save, public pages show
`sampleCompany` from `site.config.ts`.

## Site settings

[`src/site.config.ts`](../src/site.config.ts) holds what a build needs:

```ts
export const site = {
  url: "https://your-domain.com",
  locales: ["es", "en"],
  currency: "USD",
  // ...
};
```

| Setting                  | Effect                                           |
| ------------------------ | ------------------------------------------------ |
| `url`                    | Public address in the sitemap and link previews. |
| `locales`                | Enabled languages, the default first.            |
| `intlLocale`, `currency` | Number, date, and price formats.                 |

## Legal pages

`/privacy` and `/cookies` describe what the template itself stores and loads.
Have a lawyer review their text, the `privacy` and `cookies` keys of each
dictionary, before you publish, and update it when you add a service. The table
on the cookie page lists each saved item. When the text of a page changes,
change the `UPDATED` date in its `page.tsx` too.

The privacy page names the registered company, or the company name when that
detail is blank. The site links to a complaints book; it does not provide one.

Maps come from OpenFreeMap, which sets no cookies. A listing without a position
offers Google Maps, and a video or tour comes from its own provider. Those may
save cookies, so they load only when the visitor asks for them. The template
needs no cookie banner.

## Content

| Content      | Location                                                            |
| ------------ | ------------------------------------------------------------------- |
| Listings     | The `listing` table, defined in [`schema.ts`](../src/db/schema.ts)  |
| Testimonials | [`src/content/testimonials.ts`](../src/content/testimonials.ts)     |
| Page text    | [`src/i18n/es.ts`](../src/i18n/es.ts), [`en.ts`](../src/i18n/en.ts) |
| Blog posts   | `markdown/blogs/es/`, `markdown/blogs/en/`                          |
| Images       | `public/images/`                                                    |
| Brand colour | `--color-primary` in [`globals.css`](../src/app/globals.css)        |

`--color-primary` fills buttons, with dark text on them. Links and prices use
`--color-link`, a darker shade that stays readable on a light page. Change both
together; `bun run e2e` checks the contrast of the public pages.

The sample listings, agents, testimonials, and posts are placeholders. Staff
edit [listings and agents](listings.md) in the dashboard.

`en.ts` defines the shape of a dictionary. `bun run typecheck` fails when
`es.ts` lacks one of its keys.

A blog post has the same file name in every language folder. The name is the
URL, so `markdown/blogs/en/blog_1.mdx` is `/en/blogs/blog_1`.

## Languages

With two languages, every page lives under `/es/` or `/en/`. A URL without a
language redirects to the visitor's saved choice, then the browser's languages,
then the default.

With one language, such as `locales: ["es"]`, URLs have no prefix, the site sets
no language cookie and shows no language switch. A `/es/` or `/en/` link
redirects to the same page without the prefix.

Pages are translated when the site is built. A visitor's browser makes no
request for translations.
