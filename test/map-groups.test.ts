import { expect, test } from "bun:test";

import { groupByPixel } from "@/lib/map-groups";

const at = (x: number, y: number) => ({ x, y });

test("markers that would cover each other become one", () => {
  const [a, near, below, far] = [at(0, 0), at(99, 0), at(0, 40), at(300, 0)];
  expect(
    groupByPixel([a, far, near, below], (item) => item, {
      width: 100,
      height: 40,
    }),
  ).toEqual([[a, near], [far], [below]]);
});
