"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { saveSearchAction } from "@/components/Account/actions";
import { fill, localePath, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";

export type SaveSearchLabels = {
  account: Dictionary["account"];
  errors: Dictionary["errors"];
};

// A signed-out visitor goes to sign in, and the emailed link brings them back
// to this search.
export default function SaveSearchButton({
  query,
  locale,
  t,
}: {
  query: string;
  locale: Locale;
  t: SaveSearchLabels;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const accountPath = localePath(locale, "/account");

  const save = () =>
    startTransition(async () => {
      setError("");
      const result = await saveSearchAction({ query, locale });
      if (result.ok) setSaved(true);
      else if (result.error === "signInRequired") {
        router.push(`${accountPath}?next=${encodeURIComponent(query)}`);
      } else setError(fill(t.errors[result.error], {}));
    });

  if (saved) {
    return (
      <output>
        {t.account.searchSaved}{" "}
        <Link href={accountPath} className="text-primary underline">
          {t.account.savedSearches}
        </Link>
      </output>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={save}
        disabled={pending}
        className="text-primary cursor-pointer underline disabled:opacity-60"
      >
        {t.account.saveSearch}
      </button>
      {error && <span role="alert">{error}</span>}
    </>
  );
}
