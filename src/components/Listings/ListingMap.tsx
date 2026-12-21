"use client";

import {
  LngLatBounds,
  Map as MapLibre,
  Marker,
  NavigationControl,
  setWorkerUrl,
} from "maplibre-gl";
import { useTheme } from "next-themes";
import { Fragment, useEffect, useRef, useState } from "react";

import "maplibre-gl/dist/maplibre-gl.css";
import { fill } from "@/i18n/config";
import { groupByPixel } from "@/lib/map-groups";

import type { SearchItem, SearchLabels } from "./SearchResults";

export type PlacedItem = SearchItem & {
  place: NonNullable<SearchItem["place"]>;
};

setWorkerUrl(
  new URL("maplibre-gl/dist/maplibre-gl-worker.mjs", import.meta.url).href,
);

const styleUrl = (theme: string | undefined) =>
  `https://tiles.openfreemap.org/styles/${theme === "dark" ? "dark" : "positron"}`;

// The room a price needs, in pixels.
const MARKER = { width: 104, height: 44 };
const CLOSEST = 17;

const boundsOf = (items: PlacedItem[]) => {
  const bounds = new LngLatBounds();
  for (const { place } of items) bounds.extend([place.x, place.y]);
  return bounds;
};

const hasWebGL2 = () =>
  document.createElement("canvas").getContext("webgl2") !== null;

const markerClass =
  "text-dark border-dark/20 aria-pressed:bg-primary hover:bg-primary focus-visible:outline-link cursor-pointer rounded-full border bg-white px-3 py-1.5 text-sm font-medium shadow-md transition-colors focus-visible:outline-2 focus-visible:outline-offset-2";

const press = (marker: HTMLElement, chosen: string[]) => {
  const ids = marker.dataset.ids?.split(" ") ?? [];
  marker.setAttribute(
    "aria-pressed",
    String(ids.every((id) => chosen.includes(id))),
  );
};

export default function ListingMap({
  items,
  t,
}: {
  items: PlacedItem[];
  t: SearchLabels["map"];
}) {
  const container = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<MapLibre>();
  const [failed, setFailed] = useState(() => !hasWebGL2());
  const [chosen, setChosen] = useState<string[]>([]);
  const chosenNow = useRef(chosen);
  const { resolvedTheme } = useTheme();
  const style = styleUrl(resolvedTheme);
  // What the map starts with. Later values reach it through the effects below.
  const start = useRef({ items, style, t });

  useEffect(() => {
    if (!container.current) return undefined;
    const { items: first, style: firstStyle, t: labels } = start.current;
    const created = new MapLibre({
      container: container.current,
      style: firstStyle,
      bounds: boundsOf(first),
      fitBoundsOptions: { padding: 64, maxZoom: 14 },
      maxZoom: 18,
      // The page scrolls past the map unless the visitor means to move it.
      cooperativeGestures: true,
      dragRotate: false,
      pitchWithRotate: false,
      touchPitch: false,
      locale: {
        "Map.Title": labels.title,
        "NavigationControl.ZoomIn": labels.zoomIn,
        "NavigationControl.ZoomOut": labels.zoomOut,
        "AttributionControl.ToggleAttribution": labels.attribution,
        "CooperativeGesturesHandler.WindowsHelpText": labels.scroll,
        "CooperativeGesturesHandler.MacHelpText": labels.scrollMac,
        "CooperativeGesturesHandler.MobileHelpText": labels.touch,
      },
    });
    created.touchZoomRotate.disableRotation();
    created.keyboard.disableRotation();
    created.addControl(new NavigationControl({ showCompass: false }));
    // One missing tile leaves a usable map. A missing style leaves none.
    let styled = false;
    created.on("style.load", () => {
      styled = true;
    });
    created.on("error", () => {
      if (!styled) setFailed(true);
    });
    setMap(created);
    return () => {
      created.remove();
      setMap(undefined);
    };
  }, []);

  const shownStyle = useRef(style);
  useEffect(() => {
    if (!map || shownStyle.current === style) return;
    shownStyle.current = style;
    map.setStyle(style);
  }, [map, style]);

  const shownItems = useRef(items);
  useEffect(() => {
    if (!map || shownItems.current === items) return;
    shownItems.current = items;
    map.fitBounds(boundsOf(items), { padding: 64, maxZoom: 14 });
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
      const focused = markers.some((marker) =>
        marker.getElement().contains(document.activeElement),
      );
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
      // The marker that had the focus is gone.
      if (focused) map.getCanvas().focus({ preventScroll: true });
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
    if (shown) panel.current?.scrollIntoView({ block: "nearest" });
  }, [shown]);

  if (failed) return <p className="text-muted text-center">{t.failed}</p>;

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div
        ref={container}
        // The library's stylesheet sets its own font.
        style={{ fontFamily: "inherit" }}
        className="h-[28rem] overflow-hidden rounded-2xl lg:col-span-2 lg:h-[36rem]"
      />
      <div
        ref={panel}
        aria-live="polite"
        className="flex scroll-my-6 flex-col gap-6 lg:max-h-[36rem] lg:overflow-y-auto"
      >
        {cards.length === 0 ? (
          <p className="text-muted">{t.pick}</p>
        ) : (
          cards.map((item) => <Fragment key={item.id}>{item.card}</Fragment>)
        )}
      </div>
    </div>
  );
}
