"use client";

import { List, MapPin } from "lucide-react";
import dynamic from "next/dynamic";
import { Fragment, useMemo } from "react";

import CardGrid from "@/components/shared/CardGrid";
import { fill } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { Category } from "@/lib/listing";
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

import SearchFilters, { controlClass } from "./SearchFilters";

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
  categories: Record<Category, string>;
};

// The map library is large, so only a visitor who opens the map loads it.
const ListingMap = dynamic(() => import("./ListingMap"), {
  ssr: false,
  loading: () => (
    <div className="bg-primary/10 h-[70dvh] rounded-2xl lg:h-[calc(100dvh-9rem)]" />
  ),
});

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
      <SearchFilters
        t={t}
        search={search}
        districts={districts}
        currency={currency}
        onSet={set}
      />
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
        <div className="flex flex-wrap items-center gap-4 max-sm:w-full max-sm:justify-between sm:ml-auto">
          {items.some((item) => item.place) && (
            <button
              type="button"
              onClick={() =>
                onChange?.({ ...search, view: mapped ? undefined : "map" })
              }
              className="button-primary flex min-h-12 items-center gap-2 rounded-full px-6 py-2.5 font-medium"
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
            <span className="max-sm:sr-only">{t.sort}</span>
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
