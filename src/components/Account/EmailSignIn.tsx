"use client";
import { useState } from "react";
import toast from "react-hot-toast";

import { fill, localePath, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { authClient } from "@/lib/auth-client";

export default function EmailSignIn({
  locale,
  t,
  returnTo,
}: {
  locale: Locale;
  t: Dictionary["account"];
  // Where the emailed link leads. The account page by default.
  returnTo?: string;
}) {
  const [email, setEmail] = useState("");
  const [pending, setPending] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setPending(true);
    const account = localePath(locale, "/account");
    const { error } = await authClient.signIn.magicLink({
      email,
      callbackURL: returnTo ?? account,
      errorCallbackURL: account,
      metadata: { locale },
    });
    setPending(false);
    if (error) {
      toast.error(error.status === 429 ? t.rateLimited : t.failed);
      return;
    }
    setSentTo(email);
  };

  if (sentTo) {
    return (
      <output className="text-dark block text-center dark:text-white">
        {fill(t.sent, { email: sentTo })}
      </output>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <input
        type="email"
        name="email"
        autoComplete="email"
        placeholder={t.email}
        aria-label={t.email}
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className="text-dark focus:border-primary dark:focus:border-primary w-full rounded-2xl border border-black/10 bg-transparent px-5 py-3 text-base transition-colors outline-none dark:border-white/20 dark:text-white"
      />
      <button
        type="submit"
        disabled={pending}
        className="button-primary rounded-2xl px-5 py-3 text-base"
      >
        {pending ? t.sending : t.send}
      </button>
    </form>
  );
}
