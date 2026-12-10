import HeroSub from "@/components/shared/HeroSub";

// A page of headed paragraphs, such as the privacy notice.
export default function TextPage({
  title,
  intro,
  badge,
  sections,
}: {
  title: string;
  intro: string;
  badge: string;
  sections: { heading: string; text: string }[];
}) {
  return (
    <main>
      <HeroSub title={title} description={intro} badge={badge} />
      <div className="container mx-auto flex max-w-3xl flex-col gap-10 px-5 pb-14 md:pb-28">
        {sections.map(({ heading, text }) => (
          // Not a section: globals.css pads every section for the landing page.
          <div key={heading}>
            <h2 className="text-dark mb-3 text-xl font-medium dark:text-white">
              {heading}
            </h2>
            <p className="text-dark/75 text-base text-pretty dark:text-white/75">
              {text}
            </p>
          </div>
        ))}
      </div>
    </main>
  );
}
