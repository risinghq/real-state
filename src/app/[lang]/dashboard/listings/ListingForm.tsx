"use client";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import toast from "react-hot-toast";

import type { Listing } from "@/db/schema";
import { fill, localePath, locales, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import {
  CATEGORIES,
  ENERGY_RATINGS,
  FEATURES,
  MAX_DESCRIPTION_LENGTH,
  MAX_IMAGES,
  OPERATIONS,
  STATUSES,
} from "@/lib/listing";
import { PHOTO_TYPES } from "@/lib/photo";
import type { CommandResult } from "@/lib/staff-commands";
import { uploadPhoto } from "@/lib/upload-photo";

import {
  createListingAction,
  deleteListingAction,
  updateListingAction,
} from "./actions";

const inputClass =
  "text-dark focus:border-primary w-full rounded-2xl border border-solid border-black/10 bg-transparent px-4 py-2 text-base outline-none dark:border-white/20 dark:text-white";
const labelClass = "flex flex-col gap-1 text-sm";

// The form's fields as the command expects them.
function listingFields(form: FormData, listing?: Listing) {
  const text = (name: string) => {
    const value = form.get(name);
    return typeof value === "string" ? value : "";
  };
  const number = (name: string) => Number(text(name));
  return {
    id: listing?.id,
    name: text("name"),
    reference: text("reference"),
    operation: text("operation"),
    status: text("status"),
    featured: form.has("featured"),
    address: text("address"),
    district: text("district"),
    city: text("city"),
    price: number("price"),
    currency: text("currency"),
    beds: number("beds"),
    baths: number("baths"),
    area: number("area"),
    categories: form.getAll("categories"),
    features: form.getAll("features"),
    energyConsumption: text("energyConsumption"),
    energyEmissions: text("energyEmissions"),
    images: text("images")
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean),
    // A language the site does not enable keeps its saved text.
    description: {
      ...listing?.description,
      ...Object.fromEntries(
        locales.map((locale) => [locale, text(`description.${locale}`)]),
      ),
    },
  };
}

export default function ListingForm({
  listing,
  locale,
  canDelete,
  canUpload,
  t,
  property,
  errors,
}: {
  listing?: Listing;
  locale: Locale;
  canDelete: boolean;
  canUpload: boolean;
  t: Dictionary["editor"];
  property: Dictionary["property"];
  errors: Dictionary["errors"];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [uploading, setUploading] = useState(false);
  const images = useRef<HTMLTextAreaElement>(null);

  // Appends the uploaded addresses in the order the files were chosen.
  const addPhotos = async (input: HTMLInputElement) => {
    const files = [...(input.files ?? [])];
    setUploading(true);
    try {
      const added = await Promise.all(files.map(uploadPhoto));
      const area = images.current;
      if (area) {
        area.value = [area.value.trim(), ...added].filter(Boolean).join("\n");
      }
    } catch (error) {
      console.error(error);
      toast.error(t.uploadFailed);
    } finally {
      input.value = "";
      setUploading(false);
    }
  };

  const perform = (action: () => Promise<CommandResult>, success: string) => {
    startTransition(async () => {
      const result = await action();
      if (result.ok) {
        toast.success(success);
        router.push(localePath(locale, "/dashboard/listings"));
      } else {
        toast.error(fill(errors[result.error], {}));
      }
    });
  };

  const field = (
    name:
      | "name"
      | "reference"
      | "address"
      | "district"
      | "city"
      | "price"
      | "beds"
      | "baths"
      | "area",
    type: "text" | "number" = "text",
  ) => (
    <label className={labelClass}>
      {t[name]}
      <input
        className={inputClass}
        name={name}
        type={type}
        min={type === "number" ? 0 : undefined}
        defaultValue={listing?.[name]}
        required
      />
    </label>
  );

  const checkboxes = <T extends string>(
    name: "categories" | "features",
    values: readonly T[],
    labels: Record<T, string>,
    checked: readonly T[] = [],
  ) => (
    <fieldset className="flex flex-wrap gap-4">
      <legend className="mb-2 text-sm">{t[name]}</legend>
      {values.map((value) => (
        <label key={value} className="flex items-center gap-2">
          <input
            type="checkbox"
            name={name}
            value={value}
            defaultChecked={checked.includes(value)}
          />
          {labels[value]}
        </label>
      ))}
    </fieldset>
  );

  return (
    // The fields are uncontrolled and the form is not reset, so a refused save
    // keeps what the person typed.
    <form
      className="text-dark flex max-w-3xl flex-col gap-6 dark:text-white"
      onSubmit={(event) => {
        event.preventDefault();
        const fields = listingFields(
          new FormData(event.currentTarget),
          listing,
        );
        perform(
          () =>
            listing ? updateListingAction(fields) : createListingAction(fields),
          t.saved,
        );
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        {field("name")}
        {field("reference")}
        <label className={labelClass}>
          {t.operation}
          <select
            className={inputClass}
            name="operation"
            defaultValue={listing?.operation}
          >
            {OPERATIONS.map((value) => (
              <option key={value} value={value}>
                {property.operation[value]}
              </option>
            ))}
          </select>
        </label>
        <label className={labelClass}>
          {t.status}
          <select
            className={inputClass}
            name="status"
            defaultValue={listing?.status}
          >
            {STATUSES.map((value) => (
              <option key={value} value={value}>
                {t.statuses[value]}
              </option>
            ))}
          </select>
        </label>
        {field("address")}
        {field("district")}
        {field("city")}
        {field("price", "number")}
        <label className={labelClass}>
          {t.currency}
          <input
            className={inputClass}
            name="currency"
            maxLength={3}
            defaultValue={listing?.currency ?? ""}
          />
        </label>
        {field("area", "number")}
        {field("beds", "number")}
        {field("baths", "number")}
        {(["energyConsumption", "energyEmissions"] as const).map((name) => (
          <label key={name} className={labelClass}>
            {t[name]}
            <select
              className={inputClass}
              name={name}
              defaultValue={listing?.[name] ?? ""}
            >
              <option value="">{t.noRating}</option>
              {ENERGY_RATINGS.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>
      {checkboxes(
        "categories",
        CATEGORIES,
        t.categoryNames,
        listing?.categories,
      )}
      {checkboxes("features", FEATURES, property.features, listing?.features)}
      <label className={labelClass}>
        {fill(t.images, { max: MAX_IMAGES })}
        <textarea
          ref={images}
          className={inputClass}
          name="images"
          rows={4}
          defaultValue={listing?.images.join("\n")}
          required
        />
      </label>
      {canUpload && (
        <label className={labelClass}>
          {uploading ? t.uploading : t.upload}
          <input
            type="file"
            className="file:mr-3 file:cursor-pointer file:rounded-full file:border file:border-current file:bg-transparent file:px-4 file:py-2"
            accept={Object.keys(PHOTO_TYPES).join(",")}
            multiple
            disabled={uploading}
            onChange={(event) => void addPhotos(event.currentTarget)}
          />
        </label>
      )}
      {locales.map((language) => (
        <label key={language} className={labelClass}>
          {fill(t.description, { language: t.languages[language] })}
          <textarea
            className={inputClass}
            name={`description.${language}`}
            rows={5}
            maxLength={MAX_DESCRIPTION_LENGTH}
            defaultValue={listing?.description[language]}
          />
        </label>
      ))}
      <label className="flex items-center gap-2">
        <input
          type="checkbox"
          name="featured"
          defaultChecked={listing?.featured}
        />
        {t.featured}
      </label>
      <div className="flex flex-wrap gap-4">
        <button
          type="submit"
          disabled={pending || uploading}
          className="border-primary bg-primary hover:text-primary cursor-pointer rounded-full border px-6 py-2 text-base text-white transition-colors duration-300 hover:bg-transparent disabled:opacity-60"
        >
          {t.save}
        </button>
        {listing && canDelete && (
          <button
            type="button"
            disabled={pending}
            className="border-primary text-primary hover:bg-primary cursor-pointer rounded-full border px-6 py-2 text-base transition-colors duration-300 hover:text-white disabled:opacity-60"
            onClick={() => {
              if (!window.confirm(fill(t.deletePrompt, { name: listing.name })))
                return;
              perform(() => deleteListingAction({ id: listing.id }), t.deleted);
            }}
          >
            {t.delete}
          </button>
        )}
      </div>
    </form>
  );
}
