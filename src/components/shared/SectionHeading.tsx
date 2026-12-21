import { House } from "lucide-react";

import { cn } from "@/lib/utils";

export default function SectionHeading({
  badge,
  title,
  text,
  className,
}: {
  badge: string;
  title: string;
  text?: string;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <p className="text-dark/75 flex items-center gap-2.5 text-base font-semibold dark:text-white/75">
        <House size={20} className="text-primary" aria-hidden="true" />
        {badge}
      </p>
      <h2 className="text-40 lg:text-52 text-dark leading-[1.2] font-medium text-balance dark:text-white">
        {title}
      </h2>
      {text ? <p className="text-muted text-lg text-pretty">{text}</p> : null}
    </div>
  );
}
