import type { Dictionary } from "@/i18n/dictionaries";
import type { NearbyPlace } from "@/lib/nearby-places";

import { placeIcons } from "./placeIcons";

/** The names and distances of the places marked on a listing's map. */
export default function NearbyPlaces({
  places,
  t,
}: {
  places: NearbyPlace[];
  t: Dictionary["property"]["nearby"];
}) {
  if (places.length === 0) return null;
  return (
    <div className="mt-6">
      <h3 className="text-dark text-base font-medium dark:text-white">
        {t.title}
      </h3>
      <ul className="mt-3 grid gap-x-10 sm:grid-cols-2">
        {places.map(({ kind, name, meters }) => {
          const Icon = placeIcons[kind];
          return (
            <li
              key={`${kind} ${name}`}
              className="border-dark/10 flex items-center gap-3 border-b py-3 dark:border-white/15"
            >
              <Icon
                size={20}
                aria-hidden="true"
                className="text-dark shrink-0 dark:text-white"
              />
              <div className="min-w-0 flex-1">
                <p className="text-dark text-base dark:text-white">{name}</p>
                <p className="text-muted text-sm">{t.kinds[kind]}</p>
              </div>
              <p className="text-muted text-sm whitespace-nowrap tabular-nums">
                {Math.max(10, Math.round(meters / 10) * 10)} m
              </p>
            </li>
          );
        })}
      </ul>
      <p className="text-muted mt-3 text-sm">{t.note}</p>
    </div>
  );
}
