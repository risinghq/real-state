type Position = { x: number; y: number };

/** The map a listing without a position shows, found by its address. */
export function googleMapEmbed(address: string) {
  return `https://www.google.com/maps?q=${encodeURIComponent(address)}&output=embed`;
}

/** Where a visitor opens a place in the map app they already use. */
export function mapLinks(address: string, position: Position | null) {
  const query = encodeURIComponent(
    position ? `${position.y},${position.x}` : address,
  );
  return [
    {
      name: "Google Maps",
      url: `https://www.google.com/maps/search/?api=1&query=${query}`,
    },
    {
      name: "Waze",
      url: `https://waze.com/ul?${position ? "ll" : "q"}=${query}&navigate=yes`,
    },
  ];
}
