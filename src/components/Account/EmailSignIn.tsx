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
      <output className="text-dark block dark:text-white">
        {fill(t.sent, { email: sentTo })}
      </output>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <label htmlFor="sign-in-email" className="font-medium">
          {t.email}
        </label>
        <input
          id="sign-in-email"
          type="email"
          name="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="field"
        />
      </div>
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
