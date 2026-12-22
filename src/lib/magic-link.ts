// The emailed sign-in link for visitors. Staff sign in with a password only, so
// a staff or banned address gets no link. The caller learns nothing either way.
import { defaultLocale, fill, isTranslated } from "@/i18n/config";
import en from "@/i18n/en";
import es from "@/i18n/es";
import { getCompany } from "@/lib/company";
import { mailSender } from "@/lib/mail";
import { isRole } from "@/lib/roles";
import { isRecord } from "@/lib/validation";

export const LINK_MINUTES = 15;

// `account` is the user row the address belongs to, if any.
export async function sendSignInLink(
  link: { email: string; url: string; locale: unknown },
  account: unknown,
) {
  if (isRecord(account) && (isRole(account.role) || account.banned)) return;
  const send = mailSender();
  if (!send) throw new Error("Mail is not configured.");

  const t = { en, es }[isTranslated(link.locale) ? link.locale : defaultLocale]
    .mail;
  const { name } = await getCompany();
  const values = { name, url: link.url, minutes: LINK_MINUTES };
  await send({
    to: link.email,
    subject: fill(t.signInSubject, values),
    text: fill(t.signInText, values),
  });
}
