import { isLocale, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getCompany } from "@/lib/company";
import { listingCard } from "@/lib/listing-share";
import { getListing, getListings } from "@/lib/listings";
import { shareImage } from "@/lib/share-image";

export const dynamic = "force-static";

export async function generateStaticParams() {
  const listings = await getListings();
  return locales.flatMap((lang) =>
    listings.map(({ slug }) => ({ lang, file: `${slug}.jpg` })),
  );
}

export async function GET(
  _request: Request,
  { params }: RouteContext<"/share/[lang]/listings/[file]">,
) {
  const { lang, file } = await params;
  const listing = file.endsWith(".jpg")
    ? await getListing(file.slice(0, -".jpg".length))
    : undefined;
  if (!isLocale(lang) || !listing) return new Response(null, { status: 404 });
  return shareImage(
    listingCard(lang, getDictionary(lang), listing, await getCompany()),
  );
}
