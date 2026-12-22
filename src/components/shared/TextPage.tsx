import HeroSub from "@/components/shared/HeroSub";

// A page of headed paragraphs, such as the privacy notice.
export default function TextPage({
  title,
  intro,
  sections,
}: {
  title: string;
  intro: string;
  sections: { heading: string; text: string }[];
}) {
  return (
    <main>
      <HeroSub title={title} description={intro} />
      <div className="max-w-8xl container mx-auto flex flex-col gap-10 px-5 pb-14 md:pb-28 2xl:px-0">
        {sections.map(({ heading, text }) => (
          // Not a section: globals.css pads every section for the landing page.
          <div key={heading} className="max-w-3xl">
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
