import type { Listing } from "@/db/schema";
import { fill } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";

// Some countries require the rating wherever a property is offered.
export default function EnergyRating({
  listing,
  t,
  className,
}: {
  listing: Listing;
  t: Dictionary["property"];
  className: string;
}) {
  const { energyConsumption, energyEmissions } = listing;
  const ratings = [
    energyConsumption &&
      fill(t.energyConsumption, { rating: energyConsumption }),
    energyEmissions && fill(t.energyEmissions, { rating: energyEmissions }),
  ].filter(Boolean);
  if (ratings.length === 0) return null;

  return <p className={className}>{ratings.join(" · ")}</p>;
}
