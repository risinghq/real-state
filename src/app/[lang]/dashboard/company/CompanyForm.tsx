"use client";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import toast from "react-hot-toast";

import type { Company } from "@/db/schema";
import { fill, localePath, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { networks } from "@/lib/networks";
import { PHOTO_TYPES } from "@/lib/photo";
import { uploadPhoto } from "@/lib/upload-photo";

import { fileClass, inputClass, labelClass } from "../fields";
import { saveCompanyAction } from "./actions";

const legendClass = "mb-3 text-xl font-semibold";

// The form's fields as the command expects them.
function companyFields(form: FormData) {
  const text = (name: string) => {
    const value = form.get(name);
    return typeof value === "string" ? value : "";
  };
  return {
    name: text("name"),
    phone: text("phone"),
    email: text("email"),
    whatsapp: text("whatsapp"),
    address: text("address"),
    logo: text("logo"),
    logoDark: text("logoDark"),
    owner: text("owner"),
    taxId: text("taxId"),
    agentRegistration: text("agentRegistration"),
    complaintsBookUrl: text("complaintsBookUrl"),
    socials: Object.fromEntries(
      networks.map((network) => [network, text(`socials.${network}`)]),
    ),
  };
}

function Field({
  label,
  className = "",
  ...input
}: React.ComponentProps<"input"> & { label: string }) {
  return (
    <label className={`${labelClass} ${className}`}>
      {label}
      <input className={inputClass} {...input} />
    </label>
  );
}

function LogoField({
  name,
  label,
  saved,
  canUpload,
  onUploading,
  t,
}: {
  name: "logo" | "logoDark";
  label: string;
  saved?: string | null;
  canUpload: boolean;
  onUploading: (uploading: boolean) => void;
  t: Dictionary["company"];
}) {
  const [address, setAddress] = useState(saved ?? "");
  const [uploading, setUploading] = useState(false);

  const replace = async (input: HTMLInputElement) => {
    const file = input.files?.[0];
    if (!file) return;
    setUploading(true);
    onUploading(true);
    try {
      setAddress(await uploadPhoto(file));
    } catch (error) {
      console.error(error);
      toast.error(t.uploadFailed);
    } finally {
      input.value = "";
      setUploading(false);
      onUploading(false);
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <Field
        label={label}
        name={name}
        value={address}
        onChange={(event) => setAddress(event.target.value)}
      />
      {canUpload && (
        <label className={labelClass}>
          <span className="sr-only">{label}: </span>
          {uploading ? t.uploading : t.upload}
          <input
            type="file"
            className={fileClass}
            accept={Object.keys(PHOTO_TYPES).join(",")}
            disabled={uploading}
            onChange={(event) => void replace(event.currentTarget)}
          />
        </label>
      )}
    </div>
  );
}

export default function CompanyForm({
  company,
  locale,
  canUpload,
  t,
  errors,
}: {
  company?: Company;
  locale: Locale;
  canUpload: boolean;
  t: Dictionary["company"];
  errors: Dictionary["errors"];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [uploads, setUploads] = useState(0);
  const countUpload = (uploading: boolean) =>
    setUploads((count) => count + (uploading ? 1 : -1));

  const save = (form: HTMLFormElement) => {
    const fields = companyFields(new FormData(form));
    startTransition(async () => {
      const result = await saveCompanyAction(fields);
      if (!result.ok) {
        toast.error(fill(errors[result.error], {}));
        return;
      }
      toast.success(t.saved);
      // The first save ends the setup.
      if (company) router.refresh();
      else router.push(localePath(locale, "/dashboard"));
    });
  };

  return (
    // The form is not reset, so a refused save keeps what the person typed.
    <form
      className="text-dark flex max-w-3xl flex-col gap-10 dark:text-white"
      onSubmit={(event) => {
        event.preventDefault();
        save(event.currentTarget);
      }}
    >
      <fieldset>
        <legend className={legendClass}>{t.contact}</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label={t.name}
            name="name"
            autoComplete="organization"
            maxLength={100}
            defaultValue={company?.name}
            required
          />
          <Field
            label={t.email}
            name="email"
            type="email"
            maxLength={254}
            defaultValue={company?.email}
            required
          />
          <Field
            label={t.phone}
            name="phone"
            type="tel"
            maxLength={30}
            defaultValue={company?.phone}
            required
          />
          <Field
            label={t.whatsapp}
            name="whatsapp"
            type="tel"
            maxLength={30}
            defaultValue={company?.whatsapp ?? ""}
          />
          <Field
            label={t.address}
            className="sm:col-span-2"
            name="address"
            maxLength={200}
            defaultValue={company?.address}
            required
          />
        </div>
      </fieldset>
      <fieldset>
        <legend className={legendClass}>{t.logos}</legend>
        <p className="text-muted mb-4 text-base">{t.logosHint}</p>
        <div className="grid gap-4 sm:grid-cols-2">
          {(["logo", "logoDark"] as const).map((name) => (
            <LogoField
              key={name}
              name={name}
              label={t[name]}
              saved={company?.[name]}
              canUpload={canUpload}
              onUploading={countUpload}
              t={t}
            />
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className={legendClass}>{t.legal}</legend>
        <p className="text-muted mb-4 text-base">{t.legalHint}</p>
        <div className="grid gap-4 sm:grid-cols-2">
          {(["owner", "taxId", "agentRegistration"] as const).map((name) => (
            <Field
              key={name}
              label={t[name]}
              name={name}
              maxLength={200}
              defaultValue={company?.[name] ?? ""}
            />
          ))}
          <Field
            label={t.complaintsBookUrl}
            name="complaintsBookUrl"
            type="url"
            placeholder="https://"
            maxLength={500}
            defaultValue={company?.complaintsBookUrl ?? ""}
          />
        </div>
      </fieldset>
      <fieldset>
        <legend className={legendClass}>{t.socials}</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          {networks.map((network) => (
            <Field
              key={network}
              label={network}
              name={`socials.${network}`}
              type="url"
              placeholder="https://"
              maxLength={500}
              defaultValue={company?.socials[network] ?? ""}
            />
          ))}
        </div>
      </fieldset>
      <button
        type="submit"
        disabled={pending || uploads > 0}
        className="button-primary self-start rounded-full px-6 py-2 text-base"
      >
        {t.save}
      </button>
    </form>
  );
}
