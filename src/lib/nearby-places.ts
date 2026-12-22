import { VectorTile } from "@mapbox/vector-tile";
import { PbfReader } from "pbf";

const tilesUrl = "https://tiles.openfreemap.org/planet";
/** The deepest level the service has. Its tiles name every place. */
const zoom = 14;
const tilesPerSide = 2 ** zoom;
const equatorMeters = 40_075_016;
const reachMeters = 1000;
const perKind = 2;
const month = 60 * 60 * 24 * 30;

export const placeKinds = [
  "school",
  "transport",
  "supermarket",
  "park",
  "hospital",
] as const;

export type PlaceKind = (typeof placeKinds)[number];

export type NearbyPlace = {
  kind: PlaceKind;
  name: string;
  /** In a straight line. */
  meters: number;
  x: number;
  y: number;
};

type Position = { x: number; y: number };

/**
 * The closest named places of each kind around a listing, or none when the map
 * service does not answer.
 */
export async function nearbyPlaces(position: Position): Promise<NearbyPlace[]> {
  const center = toTile(position);
  const metersPerTile =
    (equatorMeters * Math.cos((position.y * Math.PI) / 180)) / tilesPerSide;
  const reach = reachMeters / metersPerTile;
  try {
    const template = await tileTemplate();
    const tiles = await Promise.all(
      range(center.x - reach, center.x + reach).flatMap((column) =>
        range(center.y - reach, center.y + reach).map((row) =>
          readTile(template, column, row),
        ),
      ),
    );
    const places = tiles.flat().map(({ kind, name, x, y }) => ({
      kind,
      name,
      meters: Math.hypot(x - center.x, y - center.y) * metersPerTile,
      x: toLongitude(x),
      y: toLatitude(y),
    }));
    return closest(places.filter(({ meters }) => meters <= reachMeters));
  } catch (error) {
    console.error("The nearby places did not load.", error);
    return [];
  }
}

function closest(places: NearbyPlace[]) {
  const sorted = places.toSorted((a, b) => a.meters - b.meters);
  return placeKinds.flatMap((kind) => {
    // A place can appear several times, once for each of its entrances or stops.
    const byName = new Map<string, NearbyPlace>();
    for (const place of sorted) {
      if (place.kind === kind && !byName.has(place.name)) {
        byName.set(place.name, place);
      }
    }
    return [...byName.values()].slice(0, perKind);
  });
}

/** The tile address holds the date of the map data, so it changes. */
async function tileTemplate() {
  const { tiles }: { tiles: string[] } = await (await load(tilesUrl)).json();
  const [template] = tiles;
  if (!template) throw new Error("The map service lists no tiles.");
  return template;
}

async function readTile(template: string, column: number, row: number) {
  const url = template
    .replace("{z}", String(zoom))
    .replace("{x}", String(column))
    .replace("{y}", String(row));
  const data = await (await load(url)).arrayBuffer();
  const layer = new VectorTile(new PbfReader(new Uint8Array(data))).layers.poi;
  if (!layer) return [];
  return range(0, layer.length - 1).flatMap((index) => {
    const feature = layer.feature(index);
    const { class: group, subclass, name } = feature.properties;
    const kind = placeKind(group, subclass);
    const point = feature.loadGeometry()[0]?.[0];
    if (!kind || !point || typeof name !== "string") return [];
    return {
      kind,
      name,
      x: column + point.x / layer.extent,
      y: row + point.y / layer.extent,
    };
  });
}

// The "school" and "hospital" classes also hold driving schools and dentists.
function placeKind(group: unknown, subclass: unknown): PlaceKind | null {
  if (subclass === "school") return "school";
  if (subclass === "hospital") return "hospital";
  if (subclass === "supermarket") return "supermarket";
  if (group === "park") return "park";
  if (group === "bus" || group === "railway") return "transport";
  return null;
}

async function load(url: string) {
  const response = await fetch(url, {
    next: { revalidate: month },
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) throw new Error(`${url} answered ${response.status}.`);
  return response;
}

function toTile({ x, y }: Position): Position {
  const latitude = (y * Math.PI) / 180;
  return {
    x: ((x + 180) / 360) * tilesPerSide,
    y: ((1 - Math.asinh(Math.tan(latitude)) / Math.PI) / 2) * tilesPerSide,
  };
}

function toLongitude(column: number) {
  return (column / tilesPerSide) * 360 - 180;
}

function toLatitude(row: number) {
  const angle = Math.PI * (1 - (2 * row) / tilesPerSide);
  return (Math.atan(Math.sinh(angle)) * 180) / Math.PI;
}

/** Whole numbers from the one under `start` to the one under `end`. */
function range(start: number, end: number) {
  const first = Math.floor(start);
  return Array.from(
    { length: Math.floor(end) - first + 1 },
    (_, index) => first + index,
  );
}
