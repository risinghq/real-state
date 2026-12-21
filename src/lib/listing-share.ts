// How a listing is described outside the site.
import { createHash } from "node:crypto";

import type { Agent, Listing } from "@/db/schema";
import { fill, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { agentJsonLd } from "@/lib/agent-share";
import { listingBadge, listingLocation, listingPrice } from "@/lib/listing";
import { pageUrl } from "@/lib/metadata";
import { site } from "@/site.config";

// Raise it when the design of the share image changes.
const CARD_DESIGN = 1;

export type ShareCard = {
  photo?: string;
  label: string;
  heading: string;
  title: string;
  text: string;
  facts: string[];
};

export function listingCard(
  locale: Locale,
  t: Dictionary,
  listing: Listing,
): ShareCard {
  return {
    photo: listing.images[0],
    label: listingBadge(t, listing),
    heading: listingPrice(locale, t, listing),
    title: listing.name,
    text: `${listing.district}, ${listing.city}`,
    facts: [
      `${t.common.bedrooms}: ${listing.beds}`,
      `${t.common.bathrooms}: ${listing.baths}`,
      `${t.common.area}: ${listing.area} m²`,
    ],
  };
}

// Chat apps and social networks keep an image for as long as its address stays
// the same, so the address changes with what the image shows.
export function listingImageUrl(
  locale: Locale,
  t: Dictionary,
  listing: Listing,
): string {
  const version = createHash("sha256")
    .update(JSON.stringify([CARD_DESIGN, listingCard(locale, t, listing)]))
    .digest("hex")
    .slice(0, 8);
  return `/share/${locale}/listings/${listing.slug}.jpg?v=${version}`;
}

export function listingDescription(
  locale: Locale,
  t: Dictionary,
  listing: Listing,
): string {
  const { name, beds, baths, area } = listing;
  return (
    listing.description[locale] ??
    fill(t.property.defaultDescription, {
      name,
      location: listingLocation(listing),
      beds,
      baths,
      area,
    })
  );
}

const availability = {
  available: "https://schema.org/InStock",
  reserved: "https://schema.org/Reserved",
  closed: "https://schema.org/SoldOut",
};

const businessFunction = {
  sale: "http://purl.org/goodrelations/v1#Sell",
  rent: "http://purl.org/goodrelations/v1#LeaseOut",
};

// schema.org data of a listing page.
export function listingJsonLd(
  locale: Locale,
  t: Dictionary,
  listing: Listing,
  agent?: Agent,
) {
  const { price, operation, status } = listing;
  const priceCurrency = listing.currency ?? site.currency;
  return {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    name: listing.name,
    description: listingDescription(locale, t, listing),
    url: pageUrl(locale, `/properties/${listing.slug}`),
    datePosted: listing.createdAt.toISOString(),
    image: listing.images.map((image) => new URL(image, site.url).href),
    mainEntity: {
      "@type": "Accommodation",
      name: listing.name,
      address: {
        "@type": "PostalAddress",
        streetAddress: listing.address,
        addressLocality: listing.district,
        addressRegion: listing.city,
      },
      ...(listing.position && {
        geo: {
          "@type": "GeoCoordinates",
          latitude: listing.position.y,
          longitude: listing.position.x,
        },
      }),
      numberOfBedrooms: listing.beds,
      numberOfBathroomsTotal: listing.baths,
      floorSize: {
        "@type": "QuantitativeValue",
        value: listing.area,
        unitCode: "MTK",
      },
    },
    offers: {
      "@type": "Offer",
      price,
      priceCurrency,
      availability: availability[status],
      businessFunction: businessFunction[operation],
      ...(agent && { offeredBy: agentJsonLd(locale, agent) }),
      ...(operation === "rent" && {
        priceSpecification: {
          "@type": "UnitPriceSpecification",
          price,
          priceCurrency,
          unitCode: "MON",
        },
      }),
    },
  };
}
