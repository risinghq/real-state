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
      <div className="text-center dark:text-white">
        <p>{empty}</p>
        <Link href={browseHref} className="text-primary underline">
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
