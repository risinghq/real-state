"use client";

import Link from "next/link";
import {
  createContext,
  useContext,
  useId,
  useState,
  useTransition,
} from "react";

import { fill } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { EnquiryKind } from "@/lib/enquiry";
import type { CommandResult } from "@/lib/staff-commands";

import { sendEnquiryAction } from "./actions";

const inputClass =
  "outline-primary h-14 w-full rounded-full border border-black/45 px-6 focus:outline dark:border-white/40";

// Joins a label to its control. A label wrapped around the control would take
// the options of a select, or the text of a textarea, into its own text.
const FieldId = createContext<string | undefined>(undefined);

export function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  const id = useId();
  return (
    <div className="flex w-full flex-col gap-2">
      <label htmlFor={id} className="text-dark dark:text-white">
        {label}
      </label>
      <FieldId value={id}>{children}</FieldId>
    </div>
  );
}

export const Input = (props: React.ComponentProps<"input">) => (
  <input id={useContext(FieldId)} className={inputClass} {...props} />
);

export const Select = (props: React.ComponentProps<"select">) => (
  <select id={useContext(FieldId)} className={inputClass} {...props} />
);

export const TextArea = (props: React.ComponentProps<"textarea">) => (
  <textarea
    id={useContext(FieldId)}
    maxLength={2000}
    className="outline-primary field-sizing-content min-h-36 rounded-2xl border border-black/45 px-6 py-3.5 focus:outline dark:border-white/40"
    {...props}
  />
);

// Who is writing. Every kind of enquiry asks for the same three details.
export function ContactFields({ t }: { t: Dictionary["contact"] }) {
  return (
    <>
      <Field label={t.name}>
        <Input name="name" autoComplete="name" maxLength={100} required />
      </Field>
      <div className="flex flex-col gap-6 lg:flex-row">
        <Field label={t.phone}>
          <Input
            type="tel"
            name="phone"
            autoComplete="tel"
            maxLength={30}
            required
          />
        </Field>
        <Field label={t.email}>
          <Input
            type="email"
            name="email"
            autoComplete="email"
            maxLength={254}
            required
          />
        </Field>
      </div>
    </>
  );
}

// Sends the fields it is given. The labels are the caller's.
export default function EnquiryForm({
  kind,
  t,
  errors,
  privacyHref,
  submit,
  sent,
  children,
}: {
  kind: EnquiryKind;
  t: Dictionary["contact"];
  errors: Dictionary["errors"];
  privacyHref: string;
  submit: string;
  sent: string;
  children: React.ReactNode;
}) {
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<CommandResult>();

  // Not a form action: React would empty the fields after a refused message.
  const send = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const input = {
      ...Object.fromEntries(new FormData(event.currentTarget)),
      kind,
    };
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
        {sent}
      </output>
    );
  }

  return (
    // "post" keeps the fields out of the address bar before hydration.
    <form method="post" onSubmit={send} className="flex flex-col gap-6">
      <input
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
      />
      {children}
      {result && (
        <p role="alert" className="text-red-600">
          {fill(errors[result.error], {})}
        </p>
      )}
      <p className="text-muted text-sm">
        {t.privacy}{" "}
        <Link href={privacyHref} className="hover:text-link underline">
          {t.privacyLink}
        </Link>
      </p>
      <button
        type="submit"
        disabled={pending}
        className="button-primary mobile:w-fit w-full rounded-full px-8 py-4 font-semibold"
      >
        {pending ? t.sending : submit}
      </button>
    </form>
  );
}
