import "server-only";
import { revalidatePath } from "next/cache";

// Listings and agents appear across the public pages, which are prerendered.
export function revalidatePublicPages() {
  revalidatePath("/[lang]", "layout");
  revalidatePath("/share", "layout");
  revalidatePath("/sitemap.xml");
}
