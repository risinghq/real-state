import type { Dictionary } from "@/i18n/dictionaries";
import { PROPERTY_TYPES } from "@/lib/enquiry";

import EnquiryForm, {
  ContactFields,
  Field,
  Input,
  Select,
  TextArea,
} from "./EnquiryForm";

export default function ValuationForm({
  t,
  contact,
  errors,
  privacyHref,
}: {
  t: Dictionary["valuation"];
  contact: Dictionary["contact"];
  errors: Dictionary["errors"];
  privacyHref: string;
}) {
  return (
    <EnquiryForm
      kind="valuation"
      t={contact}
      errors={errors}
      privacyHref={privacyHref}
      submit={t.submit}
      sent={t.sent}
    >
      <Field label={t.address}>
        <Input
          name="address"
          autoComplete="street-address"
          maxLength={200}
          required
        />
      </Field>
      <div className="flex flex-col gap-5 lg:flex-row">
        <Field label={t.type}>
          <Select name="propertyType" required defaultValue="">
            <option value="" disabled>
              {t.chooseType}
            </option>
            {PROPERTY_TYPES.map((type) => (
              <option key={type} value={type}>
                {t.types[type]}
              </option>
            ))}
          </Select>
        </Field>
        <Field label={t.area}>
          <Input name="area" type="number" inputMode="numeric" min={1} />
        </Field>
      </div>
      <ContactFields t={contact} />
      <Field label={t.message}>
        <TextArea name="message" />
      </Field>
    </EnquiryForm>
  );
}
