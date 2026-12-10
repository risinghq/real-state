# Listings

Sign in, open `/dashboard/listings`, and choose "New listing". Saving updates
the public pages and the sitemap.

Admins and agents add and edit listings. Only an admin deletes one.

## Fields

| Field       | Rule                                                     |
| ----------- | -------------------------------------------------------- |
| Name        | Sets the page address when the listing is created.       |
| Reference   | Unique.                                                  |
| Operation   | Sale or rent. A rent's price is per month.               |
| Status      | Available, reserved or closed (shown as sold or rented). |
| Price       | A whole number.                                          |
| Currency    | A code such as `PEN`. Blank uses the site's currency.    |
| Photos      | One per line, the cover first, 20 at most. See below.    |
| Description | One text per enabled language. A blank one is not shown. |
| Featured    | Highlights the listing on the home page.                 |

A listing page shows only the features its listing names. Editing a name keeps
the page address.

The list is ordered newest first, then by reference. The home page shows the
featured listings in that order, and the first listings when none is featured.

## Photos

"Upload photos" sends JPG, PNG, WebP or AVIF files of up to 15 MB to Vercel Blob
and adds their addresses to the list. A line can also name a file under
`public/`, such as `/images/properties/property1/property1.jpg`.

The button appears when `BLOB_READ_WRITE_TOKEN` is set. See
[configuration](configuration.md#photo-storage).

Removing a photo or deleting a listing leaves the uploaded file in the store.
