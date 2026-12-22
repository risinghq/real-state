import HeroSub from "@/components/shared/HeroSub";
import { fill } from "@/i18n/config";
import { formatDate } from "@/i18n/format";
import { getI18n } from "@/i18n/server";

export type LegalSection = {
  // The anchor of the section, as in /privacy#rights.
  id: string;
  heading: string;
  content: React.ReactNode;
};

// The layout of the privacy and cookie pages: when the text last changed, a
// list of its sections, and the sections in a column narrow enough to read.
export default async function LegalPage({
  title,
  intro,
  updated,
  sections,
}: {
  title: string;
  intro: string;
  // The day the text last changed, as YYYY-MM-DD.
  updated: string;
  sections: LegalSection[];
}) {
  const { locale, t } = await getI18n();
  const date = formatDate(locale, updated);

  return (
    <main>
      <HeroSub title={title} description={intro} />
      <div className="max-w-8xl container mx-auto grid gap-x-16 gap-y-10 px-5 pb-20 md:pb-28 lg:grid-cols-[16rem_minmax(0,65ch)] 2xl:px-0">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <p className="text-muted text-sm">
            {fill(t.legal.updated, { date })}
          </p>
          <nav
            aria-labelledby="contents"
            className="mt-6 border-t border-black/10 pt-6 dark:border-white/15"
          >
            <h2
              id="contents"
              className="text-dark mb-2 font-semibold dark:text-white"
            >
              {t.legal.contents}
            </h2>
            <ul>
              {sections.map(({ id, heading }) => (
                <li key={id}>
                  <a
                    href={`#${id}`}
                    className="text-muted hover:text-dark flex min-h-11 items-center underline-offset-4 hover:underline lg:min-h-10 dark:hover:text-white"
                  >
                    {heading}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <div className="text-dark/80 flex flex-col gap-12 leading-relaxed dark:text-white/80">
          {sections.map(({ id, heading, content }) => (
            // Not a section: globals.css pads every section for the landing page.
            <div key={id} id={id} className="scroll-mt-32">
              <h2 className="text-dark mb-3 text-2xl font-semibold text-balance dark:text-white">
                {heading}
              </h2>
              {content}
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
