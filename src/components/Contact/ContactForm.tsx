"use client";

import Link from "next/link";
import { useState, useTransition } from "react";

import { fill } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { CommandResult } from "@/lib/staff-commands";

import { sendEnquiryAction } from "./actions";

const inputClass =
  "outline-primary w-full rounded-full border border-black/10 px-6 py-3.5 focus:outline dark:border-white/10";

export default function ContactForm({
  t,
  errors,
  reference,
  privacyHref,
}: {
  t: Dictionary["contact"];
  errors: Dictionary["errors"];
  privacyHref: string;
  // The listing the visitor is asking about.
  reference?: string;
}) {
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<CommandResult>();

  // Not a form action: React would empty the fields after a refused message.
  const send = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const input = Object.fromEntries(new FormData(event.currentTarget));
    startTransition(async () => {
      try {
        setResult(await sendEnquiryAction(input));
      } catch (error) {
        console.error(error);
        setResult({ ok: false, error: "failed" });
      }
    });
  };

  if (result?.ok) {
    return (
      <output className="text-dark block text-xl dark:text-white">
        {t.sent}
      </output>
    );
  }

  return (
    // "post" keeps the fields out of the address bar before hydration.
    <form method="post" onSubmit={send} className="flex flex-col gap-6">
      {reference && <input type="hidden" name="reference" value={reference} />}
      <input
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
      />
      <div className="flex flex-col gap-6 lg:flex-row">
        <input
          name="name"
          autoComplete="name"
          placeholder={t.name}
          aria-label={t.name}
          maxLength={100}
          required
          className={inputClass}
        />
        <input
          type="tel"
          name="phone"
          autoComplete="tel"
          placeholder={t.phone}
          aria-label={t.phone}
          maxLength={30}
          required
          className={inputClass}
        />
      </div>
      <input
        type="email"
        name="email"
        autoComplete="email"
        placeholder={t.email}
        aria-label={t.email}
        maxLength={254}
        required
        className={inputClass}
      />
      <textarea
        name="message"
        placeholder={t.message}
        aria-label={t.message}
        defaultValue={
          reference ? fill(t.aboutListing, { reference }) : undefined
        }
        maxLength={2000}
        required
        className="outline-primary field-sizing-content min-h-48 rounded-2xl border border-black/10 px-6 py-3.5 focus:outline dark:border-white/10"
      />
      {result && (
        <p role="alert" className="text-red-600">
          {fill(errors[result.error], {})}
        </p>
      )}
      <p className="text-dark/60 text-sm dark:text-white/60">
        {t.privacy}{" "}
        <Link href={privacyHref} className="hover:text-primary underline">
          {t.privacyLink}
        </Link>
      </p>
      <button
        type="submit"
        disabled={pending}
        className="bg-primary mobile:w-fit hover:bg-dark w-full cursor-pointer rounded-full px-8 py-4 font-semibold text-white transition-colors disabled:opacity-60"
      >
        {pending ? t.sending : t.send}
      </button>
    </form>
  );
}
