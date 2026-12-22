"use client";

import { List, MapPin } from "lucide-react";
import dynamic from "next/dynamic";
import { Fragment, useMemo } from "react";

import CardGrid from "@/components/shared/CardGrid";
import { fill } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { CATEGORIES, OPERATIONS } from "@/lib/listing";
import {
  EMPTY_SEARCH,
  SORTS,
  filterListings,
  filterQuery,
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
  // Where the map shows it, in degrees, and what its marker says.
  place?: { x: number; y: number; name: string; price: string };
};

export type SearchLabels = Dictionary["search"] & {
  controls: Dictionary["map"];
  operations: Dictionary["property"]["operation"];
  categories: Record<(typeof CATEGORIES)[number], string>;
};

// The map library is large, so only a visitor who opens the map loads it.
const ListingMap = dynamic(() => import("./ListingMap"), {
  ssr: false,
  loading: () => (
    <div className="bg-primary/10 h-[28rem] rounded-2xl lg:h-[36rem]" />
  ),
});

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
      className={`text-muted flex min-w-0 flex-col justify-end gap-2 text-sm ${className}`}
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
  const results = useMemo(() => filterListings(items, search), [items, search]);
  const placed = useMemo(
    () =>
      results.flatMap(({ place, ...item }) =>
        place ? [{ ...item, place }] : [],
      ),
    [results],
  );
  const unplaced = results.length - placed.length;
  const mapped = search.view === "map";
  const currency = priceCurrency(
    items.map((item) => item.facts),
    search.operation,
  );
  const districts = [
    ...new Set(items.map((item) => item.facts.district)),
  ].toSorted((a, b) => a.localeCompare(b));

  const priceLabel = (withCurrency: string, unset: string) =>
    currency ? fill(withCurrency, { currency }) : unset;
  // Prices of different kinds have no order, so the list keeps its own.
  const sort =
    currency || search.sort === "area-desc" ? search.sort : undefined;

  // Reading the changed field through parseSearch validates it.
  const set = (name: keyof ListingSearch, value: string) => {
    const params = new URLSearchParams(searchQuery(search));
    params.set(name, value);
    // A price limit belongs to the operation it was typed for.
    if (name === "operation") {
      params.delete("min");
      params.delete("max");
    }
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
          <Field label={t.baths}>
            <select
              name="baths"
              value={search.baths ?? ""}
              onChange={(event) => set("baths", event.target.value)}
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
          <Field label={t.area}>
            <input
              type="number"
              name="area"
              min={1}
              inputMode="numeric"
              value={search.area ?? ""}
              onChange={(event) => set("area", event.target.value)}
              className={controlClass}
            />
          </Field>
          {(["min", "max"] as const).map((name) => (
            <Field
              key={name}
              label={
                name === "min"
                  ? priceLabel(t.minPrice, t.minPriceUnset)
                  : priceLabel(t.maxPrice, t.maxPriceUnset)
              }
            >
              <input
                type="number"
                name={name}
                min={1}
                inputMode="numeric"
                value={search[name] ?? ""}
                onChange={(event) => set(name, event.target.value)}
                disabled={!currency}
                placeholder={currency ? undefined : t.chooseOperation}
                className={`${controlClass} disabled:opacity-60`}
              />
            </Field>
          ))}
        </form>
      </search>
      <div className="mb-6 flex min-h-6 flex-wrap items-center gap-4 text-black dark:text-white">
        <output>{fill(t.results, { count: results.length })}</output>
        {filterQuery(search) && (
          <>
            <button
              type="button"
              onClick={() =>
                onChange?.({
                  ...EMPTY_SEARCH,
                  sort: search.sort,
                  view: search.view,
                })
              }
              className="text-link cursor-pointer underline"
            >
              {t.clear}
            </button>
            {actions}
          </>
        )}
        <div className="ml-auto flex flex-wrap items-center gap-4">
          {items.some((item) => item.place) && (
            <button
              type="button"
              onClick={() =>
                onChange?.({ ...search, view: mapped ? undefined : "map" })
              }
              className="button-outline flex items-center gap-2 rounded-full px-5 py-3"
            >
              {mapped ? (
                <List size={20} aria-hidden="true" />
              ) : (
                <MapPin size={20} aria-hidden="true" />
              )}
              {mapped ? t.showList : t.showMap}
            </button>
          )}
          <label className="text-muted flex items-center gap-3 text-sm">
            {t.sort}
            <select
              name="sort"
              value={sort ?? ""}
              onChange={(event) => set("sort", event.target.value)}
              className={`${controlClass} w-auto!`}
            >
              <option value="">{t.sorts.newest}</option>
              {SORTS.map((item) => (
                <option
                  key={item}
                  value={item}
                  disabled={!currency && item !== "area-desc"}
                >
                  {t.sorts[item]}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>
      {results.length === 0 ? (
        <p className="text-center dark:text-white">{t.none}</p>
      ) : mapped ? (
        <>
          {placed.length > 0 && (
            <ListingMap items={placed} t={t.map} controls={t.controls} />
          )}
          {unplaced > 0 && (
            <p className="text-muted mt-6">
              {fill(t.map.unplaced, { count: unplaced })}
            </p>
          )}
        </>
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
