// The daily email of new properties that match a visitor's saved searches.
import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

import { eq, inArray, sql } from "drizzle-orm";

import { db } from "@/db";
import { savedSearch, user, type Company, type Listing } from "@/db/schema";
import { defaultLocale, fill, isLocale, localePath } from "@/i18n/config";
import en from "@/i18n/en";
import es from "@/i18n/es";
import { getCompany } from "@/lib/company";
import { readAuthSecret, type Env } from "@/lib/env";
import { listingPrice } from "@/lib/listing";
import { filterListings, parseSearch, searchFacts } from "@/lib/listing-search";
import { getListings } from "@/lib/listings";
import type { SendMail } from "@/lib/mail";
import { describeSearch } from "@/lib/search-label";
import { site } from "@/site.config";

type SavedSearch = typeof savedSearch.$inferSelect;
type Match = { search: SavedSearch; listings: Listing[] };

const dictionaries = { en, es };

// Where links in an email lead.
const appUrl = (env: Env = process.env) =>
  env.BETTER_AUTH_URL?.trim() || site.url;

const sign = (userId: string) =>
  createHmac("sha256", readAuthSecret() ?? "development")
    .update(`unsubscribe:${userId}`)
    .digest("base64url");

export const unsubscribeToken = (userId: string) => `${userId}.${sign(userId)}`;

// Stops a visitor's alerts. The token is the proof, so no session is needed.
export async function unsubscribe(token: string): Promise<boolean> {
  const [userId = "", signature = ""] = token.split(".");
  const expected = Buffer.from(sign(userId));
  const given = Buffer.from(signature);
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) {
    return false;
  }
  await db.delete(savedSearch).where(eq(savedSearch.userId, userId));
  return true;
}

function newMatches(searches: SavedSearch[], listings: Listing[]): Match[] {
  const items = listings
    .filter((listing) => listing.status === "available")
    .map((listing) => ({
      listing,
      facts: searchFacts(listing, site.currency),
    }));

  return searches.flatMap((search) => {
    const found = filterListings(
      items,
      parseSearch(new URLSearchParams(search.query)),
    )
      .map((item) => item.listing)
      .filter((listing) => listing.createdAt > search.notifiedAt);
    return found.length > 0 ? [{ search, listings: found }] : [];
  });
}

function alertMail(
  to: string,
  userId: string,
  matches: Match[],
  company: Company,
) {
  const saved = matches[0]?.search.locale;
  const locale = isLocale(saved) ? saved : defaultLocale;
  const t = dictionaries[locale];
  const url = (path: string) =>
    new URL(localePath(locale, path), appUrl()).href;
  const token = encodeURIComponent(unsubscribeToken(userId));

  const blocks = matches.map(({ search, listings }) =>
    [
      describeSearch(search.query, locale, t),
      ...listings.map(
        (listing) =>
          `- ${listing.name}, ${listingPrice(locale, t, listing)}\n  ${url(`/properties/${listing.slug}`)}`,
      ),
    ].join("\n"),
  );

  return {
    to,
    subject: fill(t.mail.alertSubject, { name: company.name }),
    text: fill(t.mail.alertText, {
      matches: blocks.join("\n\n"),
      unsubscribe: url(`/unsubscribe?token=${token}`),
    }),
    // Mail programs post here from their own unsubscribe button.
    headers: {
      "List-Unsubscribe": `<${new URL(`/api/alerts/unsubscribe?token=${token}`, appUrl()).href}>`,
      "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
    },
  };
}

// One email per visitor. A search moves past the listings it named only after
// the email is accepted, so a failed send is tried again on the next run.
export async function sendAlerts(
  send: SendMail,
): Promise<{ sent: number; failed: number }> {
  const rows = await db
    .select({ search: savedSearch, email: user.email })
    .from(savedSearch)
    .innerJoin(user, eq(user.id, savedSearch.userId))
    .where(sql`${user.banned} is not true`)
    .orderBy(savedSearch.createdAt, savedSearch.id);
  const [listings, company] = await Promise.all([getListings(), getCompany()]);
  const byUser = Map.groupBy(rows, (row) => row.search.userId);
  const result = { sent: 0, failed: 0 };

  for (const [userId, owned] of byUser) {
    const matches = newMatches(
      owned.map((row) => row.search),
      listings,
    );
    if (matches.length === 0) continue;

    try {
      // One at a time: the mail provider limits requests per second.
      // oxlint-disable-next-line no-await-in-loop
      await send(alertMail(owned[0].email, userId, matches, company));
    } catch (error) {
      console.error("Alert email failed", error);
      result.failed += 1;
      continue;
    }
    result.sent += 1;
    // Compared as JavaScript dates, which drop the database's microseconds, so
    // the newest listing sent is not "newer" than itself.
    const newest = new Date(
      Math.max(
        ...matches.flatMap((match) =>
          match.listings.map((listing) => listing.createdAt.getTime()),
        ),
      ),
    );
    // Saved before the next email, so a stopped run does not send this again.
    // oxlint-disable-next-line no-await-in-loop
    await db
      .update(savedSearch)
      .set({ notifiedAt: newest })
      .where(
        inArray(
          savedSearch.id,
          matches.map((match) => match.search.id),
        ),
      );
  }
  return result;
}
