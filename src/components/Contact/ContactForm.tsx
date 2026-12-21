import { fill } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";

import EnquiryForm, { ContactFields, Field, TextArea } from "./EnquiryForm";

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
