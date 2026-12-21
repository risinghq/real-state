"use client";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import toast from "react-hot-toast";

import type { Agent, Listing } from "@/db/schema";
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

import { fileClass, inputClass, labelClass } from "../fields";
import {
  createListingAction,
  deleteListingAction,
  updateListingAction,
} from "./actions";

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
    position: text("position"),
    price: number("price"),
    fees: text("fees") ? number("fees") : null,
    currency: text("currency"),
    beds: number("beds"),
    baths: number("baths"),
    area: number("area"),
    categories: form.getAll("categories"),
    features: form.getAll("features"),
    energyConsumption: text("energyConsumption"),
    energyEmissions: text("energyEmissions"),
    agentId: text("agentId"),
    images: text("images")
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean),
    floorPlan: text("floorPlan"),
    video: text("video"),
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
  agents,
  locale,
  canDelete,
  canUpload,
  t,
  property,
  errors,
}: {
  listing?: Listing;
  agents: Pick<Agent, "id" | "name">[];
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
  const floorPlan = useRef<HTMLInputElement>(null);

  // Passes on the addresses in the order the files were chosen.
  const upload = async (
    input: HTMLInputElement,
    save: (addresses: string[]) => void,
  ) => {
    const files = [...(input.files ?? [])];
    setUploading(true);
    try {
      save(await Promise.all(files.map(uploadPhoto)));
    } catch (error) {
      console.error(error);
      toast.error(t.uploadFailed);
    } finally {
      input.value = "";
      setUploading(false);
    }
  };

  const addPhotos = (added: string[]) => {
    const area = images.current;
    if (!area) return;
    area.value = [area.value.trim(), ...added].filter(Boolean).join("\n");
  };

  const setFloorPlan = ([address]: string[]) => {
    if (floorPlan.current && address) floorPlan.current.value = address;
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
        <label className={labelClass}>
          {t.position}
          <input
            className={inputClass}
            name="position"
            placeholder="-12.1211, -77.0297"
            defaultValue={
              listing?.position
                ? `${listing.position.y}, ${listing.position.x}`
                : ""
            }
          />
        </label>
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
        <label className={labelClass}>
          {t.fees}
          <input
            className={inputClass}
            name="fees"
            type="number"
            min={1}
            defaultValue={listing?.fees ?? ""}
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
        <label className={labelClass}>
          {t.agent}
          <select
            className={inputClass}
            name="agentId"
            defaultValue={listing?.agentId ?? ""}
          >
            <option value="">{t.noAgent}</option>
            {agents.map(({ id, name }) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
        </label>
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
            className={fileClass}
            accept={Object.keys(PHOTO_TYPES).join(",")}
            multiple
            disabled={uploading}
            onChange={(event) => void upload(event.currentTarget, addPhotos)}
          />
        </label>
      )}
      <label className={labelClass}>
        {t.floorPlan}
        <input
          ref={floorPlan}
          className={inputClass}
          name="floorPlan"
          defaultValue={listing?.floorPlan ?? ""}
        />
      </label>
      {canUpload && (
        <label className={labelClass}>
          {uploading ? t.uploading : t.uploadFloorPlan}
          <input
            type="file"
            className={fileClass}
            accept={Object.keys(PHOTO_TYPES).join(",")}
            disabled={uploading}
            onChange={(event) => void upload(event.currentTarget, setFloorPlan)}
          />
        </label>
      )}
      <label className={labelClass}>
        {t.video}
        <input
          className={inputClass}
          name="video"
          type="url"
          maxLength={500}
          defaultValue={listing?.video ?? ""}
        />
      </label>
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
          className="button-primary rounded-full px-6 py-2 text-base"
        >
          {t.save}
        </button>
        {listing && canDelete && (
          <button
            type="button"
            disabled={pending}
            className="button-outline rounded-full px-6 py-2 text-base"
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
