"use client";

import { fill } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";

import EnquiryForm, {
  ContactFields,
  Field,
  Input,
  TextArea,
} from "./EnquiryForm";

const localDay = (date: Date) =>
  [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");

export default function ContactForm({
  t,
  errors,
  reference,
  visits = false,
  privacyHref,
}: {
  t: Dictionary["contact"];
  errors: Dictionary["errors"];
  privacyHref: string;
  // The listing the visitor is asking about.
  reference?: string;
  // Whether the listing can still be visited.
  visits?: boolean;
}) {
  return (
    <EnquiryForm
      kind="question"
      t={t}
      errors={errors}
      privacyHref={privacyHref}
      submit={t.send}
      sent={t.sent}
    >
      {reference && <input type="hidden" name="reference" value={reference} />}
      <ContactFields t={t} />
      {visits && (
        <Field label={t.visitDate}>
          <Input
            name="visitDate"
            type="date"
            // The page is built ahead of time, so only the browser knows today.
            onFocus={(event) => {
              event.currentTarget.min = localDay(new Date());
            }}
          />
        </Field>
      )}
      <Field label={t.message}>
        <TextArea
          name="message"
          defaultValue={
            reference ? fill(t.aboutListing, { reference }) : undefined
          }
          required
        />
      </Field>
    </EnquiryForm>
  );
}
