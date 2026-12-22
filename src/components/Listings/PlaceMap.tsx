"use client";

import { Marker } from "maplibre-gl";
import { useEffect, useRef } from "react";

import { useMap } from "@/components/shared/useMap";
import type { Dictionary } from "@/i18n/dictionaries";

export default function PlaceMap({
  position,
  title,
  failed: failedText,
  t,
}: {
  position: { x: number; y: number };
  title: string;
  failed: string;
  t: Dictionary["map"];
}) {
  const container = useRef<HTMLDivElement>(null);
  const { x, y } = position;
  const { map, failed } = useMap(
    container,
    { center: [x, y], zoom: 15 },
    title,
    t,
    true,
  );

  useEffect(() => {
    if (!map) return undefined;
    // The map's own name already says the address.
    const element = document.createElement("div");
    element.className =
      "bg-link size-7 rounded-full border-4 border-white shadow-lg";
    const marker = new Marker({ element }).setLngLat([x, y]).addTo(map);
    element.removeAttribute("aria-label");
    element.setAttribute("aria-hidden", "true");
    return () => {
      marker.remove();
    };
  }, [map, x, y]);

  if (failed) {
    return (
      <p className="text-muted flex h-full items-center justify-center px-6 text-center">
        {failedText}
      </p>
    );
  }

  return (
    <div
      ref={container}
      // The library's stylesheet sets its own font.
      style={{ fontFamily: "inherit" }}
      className="h-full"
    />
  );
}
