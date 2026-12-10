import { House } from "lucide-react";

// The header of every listing and content page.
export default function HeroSub({
  title,
  description,
  badge,
}: {
  title: string;
  description: string;
  badge: string;
}) {
  return (
    <section className="px-5 pt-40! pb-20 text-center">
      <p className="text-dark/75 flex items-center justify-center gap-2.5 text-base font-semibold dark:text-white/75">
        <House size={20} className="text-primary" aria-hidden="true" />
        {badge}
      </p>
      <h1 className="text-dark text-40 lg:text-52 font-bold text-balance dark:text-white">
        {title}
      </h1>
      <p className="text-dark/50 text-lg text-pretty dark:text-white/50">
        {description}
      </p>
    </section>
  );
}
