# Customization

Start with [`src/site.config.ts`](../src/site.config.ts):

```ts
export const site = {
  name: "Homely",
  url: "https://example.com",
  locales: ["es", "en"],
  defaultLocale: "es",
  currency: "USD",
  // ...
};
```

| Setting                            | Effect                                                       |
| ---------------------------------- | ------------------------------------------------------------ |
| `name`, `phone`, `email`           | Shown across the site.                                       |
| `address`                          | Shown with the contact details.                              |
| `url`                              | Base address of the sitemap and social metadata.             |
| `locales`, `defaultLocale`         | Enabled languages. Remove one from `locales` to turn it off. |
| `intlLocale`, `currency`           | Number, date, and price formats.                             |
| `socials`                          | Only the networks with a URL are shown.                      |
| `heroProperty`, `featuredProperty` | Slugs of the two listings highlighted on the home page.      |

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

The sample listings, testimonials, and posts are placeholders.

`en.ts` defines the shape of a dictionary. `bun run typecheck` fails when
`es.ts` lacks one of its keys.

A blog post has the same file name in every language folder. The name is the
URL, so `markdown/blogs/en/blog_1.mdx` is `/en/blogs/blog_1`.

## Languages

Every page lives under `/es/` or `/en/`. A URL without a language redirects to
the visitor's saved choice, then the browser's languages, then `defaultLocale`.

The contact form opens the visitor's mail app with a message to `email`. The
server stores nothing.
