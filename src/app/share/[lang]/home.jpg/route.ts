import { isLocale, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getCompany } from "@/lib/company";
import { shareImage } from "@/lib/share-image";

export const dynamic = "force-static";

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function GET(
  _request: Request,
  { params }: RouteContext<"/share/[lang]/home.jpg">,
) {
  const { lang } = await params;
  if (!isLocale(lang)) return new Response(null, { status: 404 });
  const t = getDictionary(lang);
  const { name } = await getCompany();
  return shareImage({
    brand: name,
    photo: "/images/properties/property1/property1.jpg",
    label: "",
    heading: t.home.heroTitle,
    title: "",
    text: t.meta.description,
    facts: [],
  });
}
