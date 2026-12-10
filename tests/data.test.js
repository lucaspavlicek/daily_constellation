import { readFileSync } from "node:fs";
import { geoArea, geoCentroid, geoContains, geoDistance } from "d3-geo";
import { describe, expect, it } from "vitest";

const read = (name) =>
  JSON.parse(readFileSync(new URL(`../public/data/${name}.json`, import.meta.url), "utf8"));
const constellations = read("constellations");
const stars = read("stars");
const SQUARE_DEGREES = (180 / Math.PI) ** 2;
const centerDegrees = ([ra, dec]) => [(((ra * 180) / Math.PI + 180) % 360) - 180, (dec * 180) / Math.PI];

describe("sky data, using the real d3", () => {
  it("covers the whole sky", () => {
    const total = constellations.reduce((sum, c) => sum + geoArea(c.boundary), 0);
    expect(total * SQUARE_DEGREES).toBeCloseTo(41252.96, 0);
  });

  it("winds every polygon so it fills its small side", () => {
    for (const c of constellations) expect(geoArea(c.boundary)).toBeLessThan(2 * Math.PI);
  });

  it("stores true area centers", () => {
    for (const c of constellations) {
      const difference = geoDistance(centerDegrees(c.center), geoCentroid(c.boundary));
      expect(difference).toBeLessThan(1e-5);
    }
  });

  it("keeps every center inside its shape, except Serpens", () => {
    const outside = constellations
      .filter((c) => !geoContains(c.boundary, centerDegrees(c.center)))
      .map((c) => c.abbr);
    expect(outside).toEqual(["ser"]);
  });

  it("puts each pole in the right constellation", () => {
    const at = (point) => constellations.filter((c) => geoContains(c.boundary, point)).map((c) => c.abbr);
    expect(at([0, 90])).toEqual(["umi"]);
    expect(at([0, -90])).toEqual(["oct"]);
  });

  it("gives every line point a star", () => {
    const points = new Set(stars.map(([lon, lat]) => `${lon},${lat}`));
    for (const c of constellations) {
      for (const line of c.lines.coordinates) {
        for (const [lon, lat] of line) expect(points.has(`${lon},${lat}`)).toBe(true);
      }
    }
  });
});
