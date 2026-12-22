"use client";

import { SlidersHorizontal } from "lucide-react";
import { useId, useState } from "react";

import { fill } from "@/i18n/config";
import { CATEGORIES, OPERATIONS } from "@/lib/listing";
import type { ListingSearch } from "@/lib/listing-search";

import type { SearchLabels } from "./SearchResults";

export const controlClass =
  "outline-primary dark:bg-dark min-h-12 w-full rounded-full border border-black/10 bg-white px-5 py-2.5 text-base text-black focus:outline dark:border-white/10 dark:text-white";

function Field({
  label,
  className = "",
  children,
}: {
  label: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <label
      className={`text-muted flex min-w-0 flex-col justify-end gap-2 text-sm ${className}`}
    >
      {label}
      {children}
    </label>
  );
}

function Choice({
  label,
  name,
  value,
  any,
  options,
  onChange,
}: {
  label: string;
  name: string;
  value: string | number | undefined;
  any: string;
  options: { value: string | number; text: string }[];
  onChange: (value: string) => void;
}) {
  return (
    <Field label={label}>
      <select
        name={name}
        value={value ?? ""}
        onChange={(event) => onChange(event.target.value)}
        className={controlClass}
      >
        <option value="">{any}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.text}
          </option>
        ))}
      </select>
    </Field>
  );
}

function Amount({
  label,
  name,
  value,
  onChange,
}: {
  label: string;
  name: string;
  value: number | undefined;
  onChange: (value: string) => void;
}) {
  return (
    <Field label={label}>
      <input
        type="number"
        name={name}
        min={1}
        inputMode="numeric"
        value={value ?? ""}
        onChange={(event) => onChange(event.target.value)}
        className={controlClass}
      />
    </Field>
  );
}

export default function SearchFilters({
  t,
  search,
  districts,
  currency,
  onSet,
}: {
  t: SearchLabels;
  search: ListingSearch;
  districts: string[];
  // Set when the prices of the chosen operation can be compared.
  currency: string | undefined;
  onSet: (name: keyof ListingSearch, value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const more = useId();
  const { district, beds, baths, area, min, max } = search;
  const hidden = [district, beds, baths, area, min, max].filter(Boolean).length;
  const counts = [1, 2, 3, 4, 5].map((count) => ({
    value: count,
    text: fill(t.atLeast, { count }),
  }));

  return (
    // Without scripts, submitting reloads the page with every listing.
    <search>
      <form
        onSubmit={(event) => event.preventDefault()}
        className="mb-6 flex flex-col gap-4"
      >
        <div className="grid grid-cols-2 items-end gap-4 lg:grid-cols-[2fr_1fr_1fr_auto]">
          <Field label={t.label} className="col-span-2 lg:col-span-1">
            <input
              type="search"
              name="q"
              autoComplete="off"
              spellCheck={false}
              value={search.q}
              onChange={(event) => onSet("q", event.target.value)}
              placeholder={t.placeholder}
              className={controlClass}
            />
          </Field>
          <Choice
            label={t.operation}
            name="operation"
            value={search.operation}
            any={t.any}
            options={OPERATIONS.map((value) => ({
              value,
              text: t.operations[value],
            }))}
            onChange={(value) => onSet("operation", value)}
          />
          <Choice
            label={t.type}
            name="category"
            value={search.category}
            any={t.any}
            options={CATEGORIES.map((value) => ({
              value,
              text: t.categories[value],
            }))}
            onChange={(value) => onSet("category", value)}
          />
          <button
            type="button"
            aria-expanded={open}
            aria-controls={more}
            onClick={() => setOpen(!open)}
            className="button-outline col-span-2 flex min-h-12 items-center justify-center gap-2 rounded-full px-5 py-2.5 lg:col-span-1"
          >
            <SlidersHorizontal size={20} aria-hidden="true" />
            {hidden > 0 ? fill(t.moreSet, { count: hidden }) : t.more}
          </button>
        </div>
        <div
          id={more}
          hidden={!open}
          className="rounded-2xl border border-black/10 p-5 dark:border-white/10"
        >
          <div className="grid grid-cols-2 items-end gap-4 lg:grid-cols-3">
            <Choice
              label={t.district}
              name="district"
              value={district}
              any={t.any}
              options={districts.map((value) => ({ value, text: value }))}
              onChange={(value) => onSet("district", value)}
            />
            <Choice
              label={t.beds}
              name="beds"
              value={beds}
              any={t.any}
              options={counts}
              onChange={(value) => onSet("beds", value)}
            />
            <Choice
              label={t.baths}
              name="baths"
              value={baths}
              any={t.any}
              options={counts}
              onChange={(value) => onSet("baths", value)}
            />
            <Amount
              label={t.area}
              name="area"
              value={area}
              onChange={(value) => onSet("area", value)}
            />
            {currency ? (
              <>
                <Amount
                  label={fill(t.minPrice, { currency })}
                  name="min"
                  value={min}
                  onChange={(value) => onSet("min", value)}
                />
                <Amount
                  label={fill(t.maxPrice, { currency })}
                  name="max"
                  value={max}
                  onChange={(value) => onSet("max", value)}
                />
              </>
            ) : (
              <p className="text-muted col-span-2 self-center text-sm">
                {t.chooseOperation}
              </p>
            )}
          </div>
        </div>
      </form>
    </search>
  );
}
