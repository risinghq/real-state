import Image from "next/image";

import type { Company } from "@/db/schema";

export type Brand = Pick<Company, "name" | "logo" | "logoDark">;

const imageClass = "h-10 w-[140px] object-contain object-left";

export default function BrandLogo({
  brand: { name, logo, logoDark },
  alwaysLight = false,
}: {
  brand: Brand;
  // For a background that is light in both themes.
  alwaysLight?: boolean;
}) {
  const light = logo ?? logoDark;
  const dark = logoDark ?? logo;
  if (!light || !dark) {
    return (
      <span
        className={`text-dark block max-w-48 truncate text-lg font-semibold sm:max-w-96 sm:text-2xl ${alwaysLight ? "" : "dark:text-white"}`}
      >
        {name}
      </span>
    );
  }

  return (
    <>
      <Image
        src={light}
        alt={name}
        width={140}
        height={40}
        className={`${imageClass} ${alwaysLight ? "" : "dark:hidden"}`}
      />
      {!alwaysLight && (
        <Image
          src={dark}
          alt={name}
          width={140}
          height={40}
          className={`${imageClass} hidden dark:block`}
        />
      )}
    </>
  );
}
