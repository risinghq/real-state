"use client";

import { Marker } from "maplibre-gl";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

import { useMap } from "@/components/shared/useMap";
import type { Dictionary } from "@/i18n/dictionaries";
import type { NearbyPlace } from "@/lib/nearby-places";

import { placeIcons } from "./placeIcons";

export default function PlaceMap({
  position,
  places,
  title,
  failed: failedText,
  t,
}: {
  position: { x: number; y: number };
  places: NearbyPlace[];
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

  const [placeElements] = useState(() =>
    places.map(() => document.createElement("div")),
  );
  useEffect(() => {
    if (!map) return undefined;
    const markers = places.flatMap((place, index) => {
      const element = placeElements[index];
      if (!element) return [];
      const marker = new Marker({ element })
        .setLngLat([place.x, place.y])
        .addTo(map);
      // The list under the map names these places.
      element.removeAttribute("aria-label");
      element.setAttribute("aria-hidden", "true");
      return marker;
    });
    return () => {
      for (const marker of markers) marker.remove();
    };
  }, [map, places, placeElements]);

  if (failed) {
    return (
      <p className="text-muted flex h-full items-center justify-center px-6 text-center">
        {failedText}
      </p>
    );
  }

  return (
    <>
      <div
        ref={container}
        // The library's stylesheet sets its own font.
        style={{ fontFamily: "inherit" }}
        className="h-full"
      />
      {places.map(({ kind, name }, index) => {
        const Icon = placeIcons[kind];
        const element = placeElements[index];
        return (
          element &&
          createPortal(
            <span
              title={name}
              className="text-dark flex size-7 items-center justify-center rounded-full bg-white shadow-md"
            >
              <Icon size={16} />
            </span>,
            element,
            `${kind} ${name}`,
          )
        );
      })}
    </>
  );
}
