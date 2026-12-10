# Listings

Sign in, open `/dashboard/listings`, and choose "New listing". Saving updates
the public pages and the sitemap.

Admins and agents add and edit listings. Only an admin deletes one.

## Fields

| Field       | Rule                                                            |
| ----------- | --------------------------------------------------------------- |
| Name        | Sets the page address when the listing is created.              |
| Reference   | Unique.                                                         |
| Operation   | Sale or rent. A rent's price is per month.                      |
| Status      | Available, reserved or closed (shown as sold or rented).        |
| Price       | A whole number.                                                 |
| Currency    | A code such as `PEN`. Blank uses the site's currency.           |
| Photos      | One path under `public/` per line, the cover first, 20 at most. |
| Description | One text per enabled language. A blank one is not shown.        |
| Featured    | Highlights the listing on the home page.                        |

A listing page shows only the features its listing names. Editing a name keeps
the page address.

The list is ordered newest first, then by reference. The home page shows the
featured listings in that order, and the first listings when none is featured.
