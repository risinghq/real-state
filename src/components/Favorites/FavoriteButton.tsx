"use client";

import { Heart } from "lucide-react";

import { toggleFavorite, useFavorites } from "./store";

// With `text` the button shows it; without, it is a heart named by `label`.
export default function FavoriteButton({
  slug,
  label,
  text,
  className,
}: {
  slug: string;
  label?: string;
  text?: string;
  className: string;
}) {
  const saved = useFavorites()?.includes(slug) ?? false;

  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={saved}
      onClick={() => toggleFavorite(slug)}
      className={`flex cursor-pointer items-center justify-center gap-2 rounded-full ${className}`}
    >
      <Heart
        aria-hidden="true"
        className={`size-5 ${saved ? "fill-primary text-primary" : ""}`}
      />
      {text}
    </button>
  );
}
