import type { Metadata } from "next";
import { redirect } from "next/navigation";

import HeroSub from "@/components/shared/HeroSub";
import { localePath } from "@/i18n/config";
import { getI18n } from "@/i18n/server";
import { unsubscribe } from "@/lib/alerts";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.unsubscribe.title, robots: { index: false } };
}

// The link in an alert email. It asks first, because mail scanners open links.
export default async function UnsubscribePage({
  searchParams,
}: PageProps<"/[lang]/unsubscribe">) {
  const { locale, t } = await getI18n();
  const { token, result } = await searchParams;
  const path = localePath(locale, "/unsubscribe");

  async function stop() {
    "use server";
    const done = typeof token === "string" && (await unsubscribe(token));
    redirect(`${path}?result=${done ? "done" : "invalid"}`);
  }

  return (
    <main>
      <HeroSub
        title={t.unsubscribe.title}
        description={t.unsubscribe.description}
        badge={t.common.properties}
      />
      <section className="pt-0! text-center dark:text-white">
        {typeof token === "string" ? (
          <form action={stop}>
            <button
              type="submit"
              className="bg-primary hover:bg-dark cursor-pointer rounded-2xl px-5 py-3 text-white transition-colors"
            >
              {t.unsubscribe.confirm}
            </button>
          </form>
        ) : (
          <output>
            {result === "done" ? t.unsubscribe.done : t.unsubscribe.invalid}
          </output>
        )}
      </section>
    </main>
  );
}
