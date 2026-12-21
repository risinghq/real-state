# Customization

Start with [`src/site.config.ts`](../src/site.config.ts):

```ts
export const site = {
  name: "Homely",
  url: "https://your-domain.com",
  locales: ["es", "en"],
  currency: "USD",
  // ...
};
```

| Setting                  | Effect                                           |
| ------------------------ | ------------------------------------------------ |
| `name`, `phone`, `email` | Shown across the site.                           |
| `address`                | Shown with the contact details.                  |
| `whatsapp`               | Used when a listing's agent has no number.       |
| `url`                    | Public address in the sitemap and link previews. |
| `locales`                | Enabled languages, the default first.            |
| `intlLocale`, `currency` | Number, date, and price formats.                 |
| `socials`                | Only the networks with a URL are shown.          |
| `legal`                  | Company identity in the footer and legal pages.  |

## Legal pages

`/privacy` and `/cookies` describe what the template itself stores and loads.
Have a lawyer review their text, the `privacy` and `cookies` keys of each
dictionary, before you publish, and update it when you add a service.

`legal` in `site.config.ts` holds the owner's name, tax ID, agent registration
number and complaints book address. A blank value is not shown. A blank `owner`
means `name`. The site links to a complaints book; it does not provide one.

A listing page loads Google Maps, and the results load OpenFreeMap, only when
the visitor asks for the map. The template needs no cookie banner.

## Content

| Content      | Location                                                            |
| ------------ | ------------------------------------------------------------------- |
| Listings     | The `listing` table, defined in [`schema.ts`](../src/db/schema.ts)  |
| Testimonials | [`src/content/testimonials.ts`](../src/content/testimonials.ts)     |
| Page text    | [`src/i18n/es.ts`](../src/i18n/es.ts), [`en.ts`](../src/i18n/en.ts) |
| Blog posts   | `markdown/blogs/es/`, `markdown/blogs/en/`                          |
| Images       | `public/images/`                                                    |
| Logo         | `public/images/header/logo.svg` and `dark-logo.svg`                 |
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
