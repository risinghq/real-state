// The header of every listing and content page.
export default function HeroSub({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <section className="max-w-8xl container mx-auto px-5 pt-32! pb-8! 2xl:px-0">
      <h1 className="text-dark text-40 lg:text-52 leading-tight font-bold text-balance dark:text-white">
        {title}
      </h1>
      <p className="text-muted mt-2 max-w-2xl text-lg text-pretty">
        {description}
      </p>
    </section>
  );
}
