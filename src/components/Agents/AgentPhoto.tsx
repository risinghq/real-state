import Image from "next/image";

import type { Agent } from "@/db/schema";

const initials = (name: string) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0))
    .join("")
    .toUpperCase();

// The name is always beside the photo, so the image needs no text of its own.
export default function AgentPhoto({
  agent,
  size,
  className,
}: {
  agent: Agent;
  size: number;
  className: string;
}) {
  return agent.photo ? (
    <Image
      src={agent.photo}
      alt=""
      width={size}
      height={size}
      className={`${className} shrink-0 rounded-full object-cover`}
    />
  ) : (
    <span
      aria-hidden
      className={`${className} bg-primary/15 text-dark flex shrink-0 items-center justify-center rounded-full font-medium dark:text-white`}
    >
      {initials(agent.name)}
    </span>
  );
}
