"use client";

import { MapPin } from "lucide-react";
import { useState } from "react";

// Google sets cookies from its map, so it loads only when the visitor asks.
export default function MapEmbed({
  location,
  title,
  show,
  notice,
}: {
  location: string;
  title: string;
  show: string;
  notice: string;
}) {
  const [shown, setShown] = useState(false);

  if (!shown) {
    return (
      <div className="bg-primary/10 flex h-[400px] flex-col items-center justify-center gap-4 rounded-2xl px-6 text-center">
        <button
          type="button"
          onClick={() => setShown(true)}
          className="bg-primary hover:bg-dark flex cursor-pointer items-center gap-2 rounded-full px-8 py-4 text-base text-white transition-colors"
        >
          <MapPin size={20} aria-hidden="true" />
          {show}
        </button>
        <p className="text-dark/60 text-sm dark:text-white/60">{notice}</p>
      </div>
    );
  }

  return (
    <iframe
      src={`https://www.google.com/maps?q=${encodeURIComponent(location)}&output=embed`}
      width="1114"
      height="400"
      title={title}
      // Google Maps requires scripts and same-origin access in this embedded
      // document, so the sandbox must allow both tokens.
      // oxlint-disable-next-line react/iframe-missing-sandbox
      sandbox="allow-scripts allow-same-origin allow-popups"
      referrerPolicy="no-referrer-when-downgrade"
      className="w-full rounded-2xl"
    />
  );
}
