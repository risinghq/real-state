import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { deleteSearchAction } from "@/components/Account/actions";
import EmailSignIn from "@/components/Account/EmailSignIn";
import SignOutButton from "@/components/Account/SignOutButton";
import HeroSub from "@/components/shared/HeroSub";
import Toaster from "@/components/shared/Toaster";
import { fill, localePath } from "@/i18n/config";
import { getI18n } from "@/i18n/server";
import { getSession } from "@/lib/dal";
import { accountsEnabled } from "@/lib/mail";
import { listSavedSearches, savedQuery } from "@/lib/saved-searches";
import { describeSearch } from "@/lib/search-label";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.account.title, robots: { index: false } };
}

export default async function AccountPage({
  searchParams,
}: PageProps<"/[lang]/account">) {
  const { locale, t } = await getI18n();
  if (!accountsEnabled()) notFound();
  const session = await getSession();
  // Better Auth adds "error" when a link is used up or too old. "next" is the
  // search a signed-out visitor tried to save.
  const { error, next } = await searchParams;
  const search = typeof next === "string" ? savedQuery(next) : "";
  const searches = session ? await listSavedSearches(session.user.id) : [];

  return (
    <main>
      <HeroSub
        title={t.account.title}
        description={t.account.description}
        badge={t.common.properties}
      />
      <section className="pt-0!">
        <div className="container mx-auto max-w-540 px-5">
          {session ? (
            <>
              <p className="dark:text-white">
                {fill(t.account.signedInAs, { email: session.user.email })}{" "}
                <SignOutButton label={t.account.signOut} />
              </p>
              <h2 className="text-dark mt-10 mb-4 text-2xl dark:text-white">
                {t.account.savedSearches}
              </h2>
              {searches.length === 0 && (
                <p className="dark:text-white">{t.account.noSearches}</p>
              )}
              <ul className="divide-y divide-black/10 dark:divide-white/10">
                {searches.map((saved) => (
                  <li
                    key={saved.id}
                    className="flex items-center justify-between gap-4 py-3"
                  >
                    <Link
                      href={localePath(locale, `/properties?${saved.query}`)}
                      className="text-primary underline"
                    >
                      {describeSearch(saved.query, locale, t)}
                    </Link>
                    <form action={deleteSearchAction}>
                      <input type="hidden" name="id" value={saved.id} />
                      <button
                        type="submit"
                        className="cursor-pointer text-black/60 underline dark:text-white/60"
                      >
                        {t.account.removeSearch}
                      </button>
                    </form>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <>
              {error && (
                <p role="alert" className="mb-4 text-center dark:text-white">
                  {t.account.linkError}
                </p>
              )}
              <EmailSignIn
                locale={locale}
                t={t.account}
                returnTo={
                  search
                    ? localePath(locale, `/properties?${search}`)
                    : undefined
                }
              />
            </>
          )}
        </div>
      </section>
      <Toaster />
    </main>
  );
}
