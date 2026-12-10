import Image from "next/image";

import { site } from "@/site.config";

export default function Logo() {
  return (
    <>
      <Image
        src="/images/header/dark-logo.svg"
        alt={site.name}
        width={150}
        height={68}
        className="dark:hidden"
      />
      <Image
        src="/images/header/logo.svg"
        alt={site.name}
        width={150}
        height={68}
        className="hidden dark:block"
      />
    </>
  );
}
