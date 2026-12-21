import type { MetadataRoute } from "next";

import { site } from "@/site.config";

// Private pages are not listed here: a crawler has to open one to read that it
// must not be indexed.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/api/" },
    sitemap: new URL("/sitemap.xml", site.url).href,
  };
}
