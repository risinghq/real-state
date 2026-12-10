"use client";

import { Fragment } from "react";

import CardGrid from "@/components/shared/CardGrid";
import { fill } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { CATEGORIES, OPERATIONS } from "@/lib/listing";
import {
  filterListings,
  parseSearch,
  priceCurrency,
  searchQuery,
  type ListingSearch,
  type SearchFacts,
} from "@/lib/listing-search";

export type SearchItem = {
  id: string;
  facts: SearchFacts;
  card: React.ReactNode;
};

export type SearchLabels = Dictionary["search"] & {
  operations: Dictionary["property"]["operation"];
  categories: Record<(typeof CATEGORIES)[number], string>;
};

const controlClass =
  "outline-primary dark:bg-dark w-full rounded-full border border-black/10 bg-white px-5 py-3 focus:outline dark:border-white/10 dark:text-white";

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
      className={`flex min-w-0 flex-col justify-end gap-2 text-sm text-black/60 dark:text-white/60 ${className}`}
    >
      {label}
      {children}
    </label>
  );
}

export default function SearchResults({
  items,
  t,
  search,
  onChange,
  actions,
}: {
  items: SearchItem[];
  t: SearchLabels;
  search: ListingSearch;
  onChange?: (search: ListingSearch) => void;
  // Shown beside the count while a filter is set.
  actions?: React.ReactNode;
}) {
  const results = filterListings(items, search);
  const currency = priceCurrency(
    items.map((item) => item.facts),
    search.operation,
  );
  const districts = [
    ...new Set(items.map((item) => item.facts.district)),
  ].toSorted((a, b) => a.localeCompare(b));

  // Reading the changed field through parseSearch validates it.
  const set = (name: keyof ListingSearch, value: string) => {
    const params = new URLSearchParams(searchQuery(search));
    params.set(name, value);
    // A price limit belongs to the operation it was typed for.
    if (name === "operation") params.delete("max");
    onChange?.(parseSearch(params));
  };

  return (
    <>
      {/* Without scripts, submitting reloads the page with every listing. */}
      <search>
        <form
          onSubmit={(event) => event.preventDefault()}
          className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-3"
        >
          <Field label={t.label} className="col-span-2 lg:col-span-1">
            <input
              type="search"
              name="q"
              value={search.q}
              onChange={(event) => set("q", event.target.value)}
              placeholder={t.placeholder}
              className={controlClass}
            />
          </Field>
          <Field label={t.operation}>
            <select
              name="operation"
              value={search.operation ?? ""}
              onChange={(event) => set("operation", event.target.value)}
              className={controlClass}
            >
              <option value="">{t.any}</option>
              {OPERATIONS.map((operation) => (
                <option key={operation} value={operation}>
                  {t.operations[operation]}
                </option>
              ))}
            </select>
          </Field>
          <Field label={t.type}>
            <select
              name="category"
              value={search.category ?? ""}
              onChange={(event) => set("category", event.target.value)}
              className={controlClass}
            >
              <option value="">{t.any}</option>
              {CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {t.categories[category]}
                </option>
              ))}
            </select>
          </Field>
          <Field label={t.district}>
            <select
              name="district"
              value={search.district}
              onChange={(event) => set("district", event.target.value)}
              className={controlClass}
            >
              <option value="">{t.any}</option>
              {districts.map((district) => (
                <option key={district} value={district}>
                  {district}
                </option>
              ))}
            </select>
          </Field>
          <Field label={t.beds}>
            <select
              name="beds"
              value={search.beds ?? ""}
              onChange={(event) => set("beds", event.target.value)}
              className={controlClass}
            >
              <option value="">{t.any}</option>
              {[1, 2, 3, 4, 5].map((count) => (
                <option key={count} value={count}>
                  {fill(t.atLeast, { count })}
                </option>
              ))}
            </select>
          </Field>
          <Field
            label={currency ? fill(t.maxPrice, { currency }) : t.maxPriceUnset}
          >
            <input
              type="number"
              name="max"
              min={1}
              inputMode="numeric"
              value={search.max ?? ""}
              onChange={(event) => set("max", event.target.value)}
              disabled={!currency}
              placeholder={currency ? undefined : t.chooseOperation}
              className={`${controlClass} disabled:opacity-60`}
            />
          </Field>
        </form>
      </search>
      <div className="mb-6 flex min-h-6 flex-wrap items-center gap-4 text-black dark:text-white">
        <output>{fill(t.results, { count: results.length })}</output>
        {searchQuery(search) && (
          <>
            <button
              type="button"
              onClick={() => onChange?.(parseSearch(new URLSearchParams()))}
              className="text-primary cursor-pointer underline"
            >
              {t.clear}
            </button>
            {actions}
          </>
        )}
      </div>
      {results.length === 0 ? (
        <p className="text-center dark:text-white">{t.none}</p>
      ) : (
        <CardGrid>
          {results.map((item) => (
            <Fragment key={item.id}>{item.card}</Fragment>
          ))}
        </CardGrid>
      )}
    </>
  );
}
