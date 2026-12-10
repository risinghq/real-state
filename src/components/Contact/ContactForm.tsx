"use client";

import { fill } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { site } from "@/site.config";

const inputClass =
  "outline-primary w-full rounded-full border border-black/10 px-6 py-3.5 focus:outline dark:border-white/10";

// The template has no mail service, so the form writes the message in the
// visitor's own mail app.
export default function ContactForm({ t }: { t: Dictionary["contact"] }) {
  const send = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const field = (key: string) => {
      const value = data.get(key);
      return typeof value === "string" ? value : "";
    };
    const subject = fill(t.subject, { name: field("name") });
    const body = [
      field("message"),
      "",
      field("name"),
      field("phone"),
      field("email"),
    ].join("\n");
    window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  return (
    <form onSubmit={send} className="flex flex-col gap-6">
      <div className="flex flex-col gap-6 lg:flex-row">
        <input
          name="name"
          autoComplete="name"
          placeholder={t.name}
          aria-label={t.name}
          required
          className={inputClass}
        />
        <input
          type="tel"
          name="phone"
          autoComplete="tel"
          placeholder={t.phone}
          aria-label={t.phone}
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
        required
        className={inputClass}
      />
      <textarea
        name="message"
        placeholder={t.message}
        aria-label={t.message}
        required
        className="outline-primary field-sizing-content min-h-48 rounded-2xl border border-black/10 px-6 py-3.5 focus:outline dark:border-white/10"
      />
      <button
        type="submit"
        className="bg-primary mobile:w-fit hover:bg-dark w-full cursor-pointer rounded-full px-8 py-4 font-semibold text-white transition-colors"
      >
        {t.send}
      </button>
      <p className="text-sm text-black/50 dark:text-white/50">{t.sendHint}</p>
    </form>
  );
}
