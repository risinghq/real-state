# Architecture

Homely is a Next.js App Router application. Public routes render property and
blog content in Spanish and English. Staff routes read authentication state
before rendering or changing staff data.

## A page request

```text
/properties -> proxy (307) -> /es/properties -> layout and page -> HTML
```

1. [`src/proxy.ts`](../src/proxy.ts) redirects a path with no language and saves
   the language of a loaded page in the `locale` cookie. With one language it
   rewrites the unprefixed path to `app/[lang]` instead.
2. [`src/app/[lang]/layout.tsx`](../src/app/[lang]/layout.tsx) is the root
   layout. It lists the languages to prerender.
3. [`src/i18n/server.ts`](../src/i18n/server.ts) reads the language with
   `next/root-params` and returns its dictionary.
4. The page reads its listings through
   [`src/lib/listings.ts`](../src/lib/listings.ts) and renders on the server.
   Client components receive only the strings they show.

Public pages are prerendered at build time, from the listings in the database at
that moment. A build with no `DATABASE_URL` prerenders a site with no listings.
A listing or an agent saved in the dashboard revalidates every page, the share
images and the sitemap.

## Routes

Paths below follow `/[lang]`, and files live under `src/app/[lang]/`.

| Route                                                                  | Content                     |
| ---------------------------------------------------------------------- | --------------------------- |
| `/`                                                                    | `src/components/Home`       |
| `/properties`, `/properties/[slug]`                                    | `src/lib/listings.ts`       |
| `/residential-homes`, `/luxury-villa`, `/apartments`, `/office-spaces` | Listings by category        |
| `/agents/[slug]`                                                       | `src/lib/agents.ts`         |
| `/favorites`                                                           | `src/components/Favorites`  |
| `/blogs`, `/blogs/[slug]`                                              | `markdown/blogs/<language>` |
| `/contactus`                                                           | Contact details and form    |
| `/sell`                                                                | Valuation request form      |
| `/signin`                                                              | Staff sign-in               |
| `/account`                                                             | Visitor sign-in and account |
| `/unsubscribe`                                                         | Stops email alerts          |
| `/privacy`, `/cookies`                                                 | Legal text from `src/i18n`  |

`/share/<language>/home.jpg` and `/share/<language>/listings/<slug>.jpg` are the
images a link preview shows. They sit outside `/[lang]`.

## Search engines and link previews

[`src/lib/metadata.ts`](../src/lib/metadata.ts) builds the title, description,
canonical address, language links and preview tags of every public page. A new
public page calls `pageMetadata` and joins the list in
[`src/app/sitemap.ts`](../src/app/sitemap.ts). A private page sets
`robots: { index: false }` instead.

[`src/lib/listing-share.ts`](../src/lib/listing-share.ts) holds what a listing
shows outside the site: its structured data, its share image and the version in
that image's address. Raise `CARD_DESIGN` there when you change the design in
[`src/lib/share-image.tsx`](../src/lib/share-image.tsx).

Protected routes and operations require the data-access layer or Better Auth.

| Route or operation             | Implementation                                                     | Access check                                  |
| ------------------------------ | ------------------------------------------------------------------ | --------------------------------------------- |
| `/dashboard`                   | `dashboard/page.tsx` and `layout.tsx`                              | `requireStaff()`                              |
| `/dashboard/listings`          | `dashboard/listings/`                                              | `requireStaff()`                              |
| Listing changes                | `dashboard/listings/actions.ts`, `src/lib/listing-commands.ts`     | `requireStaff()`, `requireAdmin()` to delete  |
| `/dashboard/agents`            | `dashboard/agents/`, `src/lib/agent-commands.ts`                   | `requireAdmin()`                              |
| `/dashboard/company`, `/setup` | `dashboard/company/`, `setup/`, `src/lib/company-commands.ts`      | `requireAdmin()`                              |
| `/api/photos`                  | `src/app/api/photos/route.ts`                                      | `requireStaff()`                              |
| `/dashboard/enquiries`         | `dashboard/enquiries/`                                             | `requireStaff()`, `requireAdmin()` to delete  |
| Sending an enquiry             | `src/components/Contact/actions.ts`, `src/lib/enquiry-commands.ts` | Public, limited per address                   |
| `/dashboard/staff`             | `dashboard/staff/page.tsx`                                         | `requireAdmin()`                              |
| Staff changes                  | `dashboard/staff/actions.ts`, `src/lib/staff-commands.ts`          | `requireAdmin()`, then Better Auth            |
| `/change-password`             | `change-password/page.tsx`                                         | `requireStaff({ allowPasswordChange: true })` |
| `/api/auth/*`                  | `src/app/api/auth/[...all]/route.ts`                               | Better Auth                                   |
| Saved searches                 | `src/components/Account/actions.ts`, `src/lib/saved-searches.ts`   | Signed-in user                                |
| Favorites sync                 | `src/components/Favorites/actions.ts`, `src/lib/favorites.ts`      | Signed-in user                                |
| `/api/alerts/send`             | `src/lib/alerts.ts`                                                | `CRON_SECRET` bearer token                    |
| Unsubscribe                    | `/api/alerts/unsubscribe`, `/unsubscribe`                          | Signed link                                   |

## Authentication boundary

The proxy redirects a request with no session cookie from the dashboard to the
sign-in page. It does not validate the cookie. Pages and server actions read the
session through `src/lib/dal.ts`, which applies the decisions in
`src/lib/access.ts`. Better Auth checks its admin endpoints again.

The [authentication manual](auth.md) owns roles, sessions, staff operations, and
password rules.

## Data ownership

`src/db/index.ts` creates the PostgreSQL pool and passes it to Drizzle.
`src/db/schema.ts` owns the `listing`, `agent`, `enquiry`, `saved_search` and
`favorite` tables and the Better Auth tables: `user`, `session`, `account`,
`verification`, and `rate_limit`. The committed SQL in `drizzle/`, including the
sample listings, is applied by `scripts/migrate.ts`.

Testimonials, page text, and blog posts are files in the source tree, outside
the database boundary. [Customization](customization.md) lists them.

## Module map

| Area                                     | Responsibility                                               |
| ---------------------------------------- | ------------------------------------------------------------ |
| `src/app`                                | Routes, layouts, pages, server actions, and the auth route   |
| `src/components`                         | Rendered page and UI components                              |
| `src/i18n`                               | Languages, dictionaries, and formats                         |
| `src/content`                            | Testimonials                                                 |
| `src/lib/listings.ts`                    | The read of listings                                         |
| `src/lib/listing-search.ts`              | The visitor's search filters, run in the browser             |
| `src/lib/map-groups.ts`                  | Joining map markers that would cover each other              |
| `src/lib/listing-commands.ts`            | Validated listing writes called by server actions            |
| `src/lib/agents.ts`                      | The read of agents                                           |
| `src/lib/agent-commands.ts`              | Validated agent writes called by server actions              |
| `src/lib/company.ts`                     | The read of the company details, with the sample as fallback |
| `src/lib/company-commands.ts`            | Validated company writes called by server actions            |
| `src/lib/enquiries.ts`                   | The read of enquiries                                        |
| `src/lib/enquiry-commands.ts`            | Validated, rate-limited enquiry writes                       |
| `src/lib/auth.ts`                        | Better Auth configuration and hooks                          |
| `src/lib/access.ts` and `src/lib/dal.ts` | Access decisions, session reads, and redirects               |
| `src/lib/staff-commands.ts`              | Validated staff operations called by server actions          |
| `src/lib/saved-searches.ts`              | A visitor's saved searches                                   |
| `src/lib/favorites.ts`                   | A signed-in visitor's favorites                              |
| `src/lib/alerts.ts`                      | The daily alert emails and unsubscribe links                 |
| `src/lib/mail.ts`                        | Sending through Resend                                       |
| `src/db`                                 | Drizzle connection and database schema                       |
| `scripts`                                | Explicit migration and first-admin commands                  |
| `test`                                   | Authentication, access, action, seed, and environment tests  |
