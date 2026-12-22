"use client";

import {
  Map as MapLibre,
  type MapOptions,
  NavigationControl,
  setWorkerUrl,
} from "maplibre-gl";
import { useTheme } from "next-themes";
import { type RefObject, useEffect, useRef, useState } from "react";

import "maplibre-gl/dist/maplibre-gl.css";
import type { Dictionary } from "@/i18n/dictionaries";

setWorkerUrl(
  new URL("maplibre-gl/dist/maplibre-gl-worker.mjs", import.meta.url).href,
);

const styleUrl = (theme: string | undefined) =>
  `https://tiles.openfreemap.org/styles/${theme === "dark" ? "dark" : "positron"}`;

const hasWebGL2 = () =>
  document.createElement("canvas").getContext("webgl2") !== null;

/**
 * Draws a map in `container` and follows the theme. `view` and the texts count
 * only when the map is created. `failed` means there is no map to show.
 */
export function useMap(
  container: RefObject<HTMLDivElement | null>,
  view: Pick<MapOptions, "bounds" | "center" | "fitBoundsOptions" | "zoom">,
  title: string,
  t: Dictionary["map"],
) {
  const [map, setMap] = useState<MapLibre>();
  const [failed, setFailed] = useState(() => !hasWebGL2());
  const { resolvedTheme } = useTheme();
  const style = styleUrl(resolvedTheme);
  const start = useRef({ view, style, title, t });

  useEffect(() => {
    if (!container.current) return undefined;
    const { t: labels, ...first } = start.current;
    const created = new MapLibre({
      ...first.view,
      container: container.current,
      style: first.style,
      maxZoom: 18,
      // The page scrolls past the map unless the visitor means to move it.
      cooperativeGestures: true,
      dragRotate: false,
      pitchWithRotate: false,
      touchPitch: false,
      locale: {
        "Map.Title": first.title,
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
  }, [container]);

  const shownStyle = useRef(style);
  useEffect(() => {
    if (!map || shownStyle.current === style) return;
    shownStyle.current = style;
    map.setStyle(style);
  }, [map, style]);

  return { map, failed };
}
