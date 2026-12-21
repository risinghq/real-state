export type Pixel = { x: number; y: number };

// Splits items into groups whose markers would cover each other on the screen.
// The first item of a group is the one the others are near.
export function groupByPixel<T>(
  items: T[],
  project: (item: T) => Pixel,
  size: { width: number; height: number },
): [T, ...T[]][] {
  const groups: { at: Pixel; items: [T, ...T[]] }[] = [];
  for (const item of items) {
    const at = project(item);
    const near = groups.find(
      (group) =>
        Math.abs(group.at.x - at.x) < size.width &&
        Math.abs(group.at.y - at.y) < size.height,
    );
    if (near) near.items.push(item);
    else groups.push({ at, items: [item] });
  }
  return groups.map((group) => group.items);
}
