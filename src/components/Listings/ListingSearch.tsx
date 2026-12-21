"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";

import SaveSearchButton, {
  type SaveSearchLabels,
} from "@/components/Account/SaveSearchButton";
import type { Locale } from "@/i18n/config";
import {
  filterQuery,
  parseSearch,
  searchQuery,
  type ListingSearch as Search,
} from "@/lib/listing-search";

import SearchResults, {
  type SearchItem,
  type SearchLabels,
} from "./SearchResults";

// The filters live in the address, so a search can be shared and survives the
// back button. The cards are rendered on the server and only chosen here.
export default function ListingSearch({
  items,
  t,
  save,
}: {
  items: SearchItem[];
  t: SearchLabels;
  // Absent on a site without visitor accounts.
  save?: { locale: Locale; t: SaveSearchLabels };
}) {
  const query = useSearchParams().toString();
  const [seen, setSeen] = useState(query);
  // Fields show this, not the address: the router updates its copy of the
  // address in a transition, which would move the cursor while typing.
  const [search, setSearch] = useState(() =>
    parseSearch(new URLSearchParams(query)),
  );

  // The address changed from outside, such as a link to this page.
  if (query !== seen) {
    setSeen(query);
    if (query !== searchQuery(search)) {
      setSearch(parseSearch(new URLSearchParams(query)));
    }
  }

  const change = (next: Search) => {
    setSearch(next);
    const nextQuery = searchQuery(next);
    window.history.replaceState(
      null,
      "",
      nextQuery ? `?${nextQuery}` : window.location.pathname,
    );
  };

  const filters = filterQuery(search);

  return (
    <SearchResults
      items={items}
      t={t}
      search={search}
      onChange={change}
      actions={
        save && (
          <SaveSearchButton
            key={filters}
            query={filters}
            locale={save.locale}
            t={save.t}
          />
        )
      }
    />
  );
}
