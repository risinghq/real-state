"use client";
import { useRouter } from "next/navigation";

import { localePath, type Locale } from "@/i18n/config";
import { authClient } from "@/lib/auth-client";

export default function SignOutButton({
  locale,
  label,
  className,
}: {
  locale: Locale;
  label: string;
  className: string;
}) {
  const router = useRouter();

  const signOut = async () => {
    await authClient.signOut();
    router.push(localePath(locale, "/"));
    router.refresh();
  };

  return (
    <button type="button" onClick={signOut} className={className}>
      {label}
    </button>
  );
}
