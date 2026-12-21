import { site } from "@/site.config";

// The number is digits only. Without one, the site's; null when that is blank.
export function whatsappUrl(
  number: string | null | undefined,
  message: string,
): string | null {
  const recipient = number || site.whatsapp;
  return recipient
    ? `https://wa.me/${recipient}?text=${encodeURIComponent(message)}`
    : null;
}
