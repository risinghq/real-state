# Customization

Start with [`src/site.config.ts`](../src/site.config.ts):

```ts
export const site = {
  name: "Homely",
  url: "https://example.com",
  locales: ["es", "en"],
  currency: "USD",
  // ...
};
```

| Setting                            | Effect                                                  |
| ---------------------------------- | ------------------------------------------------------- |
| `name`, `phone`, `email`           | Shown across the site.                                  |
| `address`                          | Shown with the contact details.                         |
| `url`                              | Base address of the sitemap and social metadata.        |
| `locales`                          | Enabled languages, the default first.                   |
| `intlLocale`, `currency`           | Number, date, and price formats.                        |
| `socials`                          | Only the networks with a URL are shown.                 |
| `heroProperty`, `featuredProperty` | Slugs of the two listings highlighted on the home page. |

## Content

| Content      | Location                                                            |
| ------------ | ------------------------------------------------------------------- |
| Listings     | [`src/content/properties.ts`](../src/content/properties.ts)         |
| Testimonials | [`src/content/testimonials.ts`](../src/content/testimonials.ts)     |
| Page text    | [`src/i18n/es.ts`](../src/i18n/es.ts), [`en.ts`](../src/i18n/en.ts) |
| Blog posts   | `markdown/blogs/es/`, `markdown/blogs/en/`                          |
| Images       | `public/images/`                                                    |
| Logo         | `public/images/header/logo.svg` and `dark-logo.svg`                 |
| Brand colour | `--color-primary` in [`globals.css`](../src/app/globals.css)        |

The sample listings, testimonials, and posts are placeholders. A listing page
shows only the `features` its listing names.

Each listing has a unique `reference`, a `district`, an `operation` (`sale` or
`rent`) and a `status` (`available`, `reserved` or `closed`, shown as sold or
rented). A rent's `price` is per month. Set `currency` on a listing priced in
another currency than the site's, such as `"PEN"`.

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

The contact form opens the visitor's mail app with a message to `email`. The
server stores nothing.
