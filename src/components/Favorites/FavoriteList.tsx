"use client";

import Link from "next/link";
import { Fragment } from "react";

import CardGrid from "@/components/shared/CardGrid";

import { useFavorites } from "./store";

export default function FavoriteList({
  items,
  empty,
  browse,
  browseHref,
}: {
  items: { id: string; card: React.ReactNode }[];
  empty: string;
  browse: string;
  browseHref: string;
}) {
  const saved = useFavorites();
  if (!saved) return null;

  const results = items.filter((item) => saved.includes(item.id));
  if (results.length === 0) {
    return (
      <div className="dark:text-white">
        <p className="mb-6">{empty}</p>
        <Link
          href={browseHref}
          className="button-primary inline-block rounded-full px-6 py-3 font-medium"
        >
          {browse}
        </Link>
      </div>
    );
  }

  return (
    <CardGrid>
      {results.map((item) => (
        <Fragment key={item.id}>{item.card}</Fragment>
      ))}
    </CardGrid>
  );
}
