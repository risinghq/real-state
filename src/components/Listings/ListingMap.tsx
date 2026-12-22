"use client";

import { X } from "lucide-react";
import { LngLatBounds, Marker } from "maplibre-gl";
import { Fragment, useEffect, useRef, useState } from "react";

import { useMap } from "@/components/shared/useMap";
import { fill } from "@/i18n/config";
import { groupByPixel } from "@/lib/map-groups";

import type { SearchItem, SearchLabels } from "./SearchResults";

export type PlacedItem = SearchItem & {
  place: NonNullable<SearchItem["place"]>;
};

// The room a price needs, in pixels.
const MARKER = { width: 104, height: 44 };
const CLOSEST = 17;
const FIT = { padding: 64, maxZoom: 14 };

const boundsOf = (items: PlacedItem[]) => {
  const bounds = new LngLatBounds();
  for (const { place } of items) bounds.extend([place.x, place.y]);
  return bounds;
};

const markerClass =
  "text-dark border-dark/20 aria-pressed:bg-primary hover:bg-primary focus-visible:outline-link cursor-pointer rounded-full border bg-white px-3 py-1.5 text-sm font-medium shadow-md before:absolute before:inset-x-0 before:-inset-y-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2";

const idsOf = (marker: HTMLElement) => marker.dataset.ids?.split(" ") ?? [];

const press = (marker: HTMLElement, chosen: string[]) => {
  marker.setAttribute(
    "aria-pressed",
    String(idsOf(marker).every((id) => chosen.includes(id))),
  );
};

export default function ListingMap({
  items,
  t,
  controls,
}: {
  items: PlacedItem[];
  t: SearchLabels["map"];
  controls: SearchLabels["controls"];
}) {
  const container = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const { map, failed } = useMap(
    container,
    { bounds: boundsOf(items), fitBoundsOptions: FIT },
    t.title,
    controls,
  );
  const [chosen, setChosen] = useState<string[]>([]);
  const chosenNow = useRef(chosen);

  const shownItems = useRef(items);
  useEffect(() => {
    if (!map || shownItems.current === items) return;
    shownItems.current = items;
    map.fitBounds(boundsOf(items), FIT);
  }, [map, items]);

  useEffect(() => {
    if (!map) return undefined;
    let markers: Marker[] = [];

    const choose = (group: PlacedItem[]) => {
      const bounds = boundsOf(group);
      const camera = map.cameraForBounds(bounds, {
        padding: 96,
        maxZoom: CLOSEST,
      });
      const closer = camera?.zoom !== undefined && camera.zoom > map.getZoom();
      const together =
        bounds.getNorthEast().distanceTo(bounds.getSouthWest()) < 20;
      if (group.length > 1 && closer && !together) {
        map.fitBounds(bounds, { padding: 96, maxZoom: CLOSEST });
        return;
      }
      setChosen(group.map((item) => item.id));
    };

    const draw = () => {
      const focused = markers
        .map((marker) => marker.getElement())
        .find((element) => element === document.activeElement);
      for (const marker of markers) marker.remove();
      markers = groupByPixel(
        items,
        ({ place }) => map.project([place.x, place.y]),
        MARKER,
      ).map((group) => {
        const [{ place }] = group;
        const element = document.createElement("button");
        element.type = "button";
        element.className = markerClass;
        element.textContent =
          group.length === 1
            ? place.price
            : fill(t.group, { count: group.length });
        if (group.length === 1) {
          element.setAttribute("aria-label", `${place.name}, ${place.price}`);
        }
        element.dataset.ids = group.map((item) => item.id).join(" ");
        press(element, chosenNow.current);
        element.addEventListener("click", () => choose(group));
        return new Marker({ element }).setLngLat([place.x, place.y]).addTo(map);
      });
      // The focus follows its first listing to the marker that now shows it.
      if (focused) {
        const [id] = idsOf(focused);
        const next = markers
          .map((marker) => marker.getElement())
          .find((element) => idsOf(element).includes(id));
        (next ?? map.getCanvas()).focus({ preventScroll: true });
      }
    };

    draw();
    map.on("zoomend", draw);
    return () => {
      map.off("zoomend", draw);
      for (const marker of markers) marker.remove();
    };
  }, [map, items, t]);

  // A choice changes the markers in place, so the pressed one keeps the focus.
  useEffect(() => {
    chosenNow.current = chosen;
    for (const element of container.current?.querySelectorAll<HTMLElement>(
      "[data-ids]",
    ) ?? []) {
      press(element, chosen);
    }
  }, [chosen]);

  const cards = items.filter((item) => chosen.includes(item.id));
  const shown = cards.map((item) => item.id).join(" ");
  useEffect(() => {
    if (!shown || !panel.current) return;
    panel.current.scrollIntoView({ block: "nearest" });
    const box = panel.current.getBoundingClientRect();
    // On a wide screen the panel lies over the map and can hide the choice.
    const marker = container.current
      ?.querySelector("[data-ids][aria-pressed=true]")
      ?.getBoundingClientRect();
    if (
      marker &&
      marker.left < box.right &&
      marker.top < box.bottom &&
      marker.bottom > box.top
    ) {
      map?.panBy([marker.left - box.right - 24, 0]);
    }
  }, [map, shown]);

  const close = () => {
    container.current
      ?.querySelector<HTMLElement>("[data-ids][aria-pressed=true]")
      ?.focus();
    setChosen([]);
  };

  if (failed) return <p className="text-muted text-center">{t.failed}</p>;

  return (
    <div className="relative">
      <div
        ref={container}
        // The library's stylesheet sets its own font.
        style={{ fontFamily: "inherit" }}
        className="h-[70dvh] overflow-hidden rounded-2xl lg:h-[calc(100dvh-9rem)]"
      />
      <div
        ref={panel}
        aria-live="polite"
        className="dark:bg-dark mt-4 scroll-mt-28 scroll-mb-6 rounded-2xl bg-white lg:absolute lg:top-4 lg:left-4 lg:mt-0 lg:max-h-[calc(100%-2rem)] lg:max-w-96 lg:overflow-y-auto lg:shadow-lg"
      >
        {cards.length === 0 ? (
          <p className="text-muted lg:px-5 lg:py-3">{t.pick}</p>
        ) : (
          <>
            <button
              type="button"
              onClick={close}
              className="text-link flex min-h-11 w-full cursor-pointer items-center justify-end gap-2 px-5"
            >
              {t.close}
              <X size={20} aria-hidden="true" />
            </button>
            <div className="flex flex-col gap-6">
              {cards.map((item) => (
                <Fragment key={item.id}>{item.card}</Fragment>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
