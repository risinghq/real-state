# Listings

Sign in, open `/dashboard/listings`, and choose "New listing". Saving updates
the public pages, the sitemap and the image a shared link shows.

Admins and agents add and edit listings. Only an admin deletes one.

## Fields

| Field       | Rule                                                     |
| ----------- | -------------------------------------------------------- |
| Name        | Sets the page address when the listing is created.       |
| Reference   | Unique.                                                  |
| Operation   | Sale or rent. A rent's price is per month.               |
| Position    | Latitude and longitude, as Google Maps copies them.      |
| Status      | Available, reserved or closed (shown as sold or rented). |
| Price       | A whole number.                                          |
| Currency    | A code such as `PEN`. Blank uses the site's currency.    |
| Fees        | What the owner pays each month. Blank is not shown.      |
| Energy      | Consumption and emissions, A to G. Blank is not shown.   |
| Photos      | One per line, the cover first, 20 at most. See below.    |
| Floor plan  | One image, on the same terms as a photo.                 |
| Video       | A link to a video or virtual tour. See below.            |
| Description | One text per enabled language. A blank one is not shown. |
| Agent       | Who a client contacts. Blank shows the site's contacts.  |
| Featured    | Highlights the listing on the home page.                 |

A listing page shows only the features its listing names. Editing a name keeps
the page address.

A video or virtual tour from YouTube, Vimeo, Matterport or Kuula plays on the
listing page once the visitor asks for it. Any other `https://` link opens in a
new tab. [`listing-media.ts`](../src/lib/listing-media.ts) holds the providers.
To add one, also name it in the privacy and cookie texts.

The list is ordered newest first, then by reference. The home page shows the
featured listings in that order, and the first listings when none is featured.

## Agents

An admin adds and edits agents in `/dashboard/agents`. An agent profile is what
clients see. It is separate from a staff account and gives no access to the
dashboard.

Each agent has a public page, `/agents/<name>`, with their contacts and
listings. The address is set when the profile is created and stays when the name
changes. A blank WhatsApp number uses the site's. A blank photo shows the
agent's initials.

Deleting an agent keeps their listings, which then show the site's contacts.

## Visits

The question form on a listing page has an optional day for a visit. The
dashboard marks an enquiry that has one, and staff confirm the time with the
client. A closed listing does not offer visits.

## Similar listings

A listing page ends with up to three available listings of the same operation.
`similarListings` in [`src/lib/listing.ts`](../src/lib/listing.ts) picks them.

## Favorites

Visitors save listings with the heart button and see them on `/favorites`. The
list stays in the browser's local storage, so it needs no account. A
[signed-in visitor](visitors.md#favorites) also keeps it across devices.

## Search

Visitors filter `/properties` by text, operation, type, district, bedrooms,
bathrooms, smallest area and price. The text matches the name, address,
district, city and reference, ignoring accents. The list sorts by date, price or
area. Filtering and sorting by price need an operation whose listings share one
currency.

Text, operation and type are always in view. The others are behind "More
filters", which counts the ones in use.

The filters and the order are kept in the address, so a link such as
`/en/properties?operation=rent&sort=price` opens the same list. Filtering runs
in the browser over the prerendered listings, in
[`src/lib/listing-search.ts`](../src/lib/listing-search.ts).

## Map

"Show map" fills the page with a map of the results, and picking a price shows
its card over it. The wheel zooms this map, since it is what the visitor came to
use. Only listings with a position appear there, and a note counts the others.
Prices that would cover each other become one marker, which zooms in when
picked. `view=map` keeps the map in the address.

The listing page shows a position on the same kind of map, loaded when the
visitor scrolls near it. There the wheel scrolls the page until the visitor
presses the map. Without a position the page offers a Google map of the address,
loaded on request. Links open the place in Google Maps and Waze.

Under that map, a list names the two closest schools, stops, supermarkets, parks
and hospitals within 1 km, and the map marks them.
[`nearby-places.ts`](../src/lib/nearby-places.ts) reads them on the server from
the same tiles and keeps them for a month. Distances are in a straight line. The
list is left out when the position is missing or the tiles do not load.

The map draws with MapLibre and loads its tiles from
[OpenFreeMap](https://openfreemap.org), which needs no key and promises no
uptime. To use another provider, change `styleUrl` in
[`useMap.ts`](../src/components/shared/useMap.ts), `tilesUrl` in
[`nearby-places.ts`](../src/lib/nearby-places.ts) and the service named in
`/privacy` and `/cookies`.

## Photos

"Upload photos" sends JPG, PNG, WebP or AVIF files of up to 15 MB to Vercel Blob
and adds their addresses to the list. A line can also name a file under
`public/`, such as `/images/properties/property1/property1.jpg`.

The button appears when `BLOB_READ_WRITE_TOKEN` is set. See
[configuration](configuration.md#photo-storage).

The listing page shows the first four photos. Clicking one opens a full-screen
viewer with all of them, moved by swipe, arrow keys or buttons.

Removing a photo or deleting a listing leaves the uploaded file in the store.
