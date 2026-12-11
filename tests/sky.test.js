import { describe, expect, it } from "vitest";
import { GUESSED_COLOR, MISSED_COLORS, colorForMissed } from "../src/sky/colors.js";
import { labelsForPlot, placeDirections, placeDirectionRing, placeLabels } from "../src/sky/labels.js";
import { MAP_SIZE, SKY_RADIUS, makeProjection } from "../src/sky/projection.js";
import { starBins } from "../src/sky/stars.js";

const CENTER = MAP_SIZE / 2;
const IDENTITY = { k: 1, x: 0, y: 0 };

describe("projection", () => {
  const projection = makeProjection([83, 10]);

  it("puts the zenith at the center", () => {
    const [x, y] = projection([83, 10]);
    expect(x).toBeCloseTo(CENTER);
    expect(y).toBeCloseTo(CENTER);
  });

  it("shows north up and east on the left, like a sky view", () => {
    expect(projection([83, 40])[1]).toBeLessThan(CENTER);
    expect(projection([103, 10])[0]).toBeLessThan(CENTER);
  });

  it("puts the horizon at the edge of the sky", () => {
    const [x, y] = projection([83, -80]);
    expect(Math.hypot(x - CENTER, y - CENTER)).toBeCloseTo(SKY_RADIUS);
  });
});

describe("colors", () => {
  it("caps plots missed at 4 or more", () => {
    expect(colorForMissed(0)).toBe(MISSED_COLORS[0]);
    expect(colorForMissed(4)).toBe(MISSED_COLORS[4]);
    expect(colorForMissed(9)).toBe(MISSED_COLORS[4]);
  });

  it("uses a different color for every state", () => {
    expect(new Set([...MISSED_COLORS, GUESSED_COLOR]).size).toBe(6);
  });
});

describe("stars", () => {
  const zenith = [0, 0];
  const projection = makeProjection(zenith);

  it("leaves out stars below the horizon", () => {
    const bins = starBins([[0, 0, 1], [180, 0, 1]], projection, zenith);
    expect(bins.map((b) => b.d).join("").match(/M/g)).toHaveLength(1);
  });

  it("draws fainter stars smaller and first", () => {
    const bins = starBins([[0, 0, 5], [1, 1, -1]], projection, zenith).filter((b) => b.d);
    expect(bins[0].diameter).toBeLessThan(bins[1].diameter);
  });
});

describe("labels", () => {
  const label = (text, at) => ({ text, at });

  it("puts the pinned label first, ahead of larger constellations", () => {
    const projection = makeProjection([0, 0]);
    const constellation = (abbr, area) => ({ abbr, name: abbr, area, centerDegrees: [0, 0] });
    const labels = labelsForPlot(
      [constellation("big", 2), constellation("small", 1)],
      projection,
      [0, 0],
      "small",
    );
    expect(labels.map((l) => l.abbr)).toEqual(["small", "big"]);
    expect(labels[0].pinned).toBe(true);
  });

  it("hides a label that overlaps a larger one", () => {
    const placed = placeLabels(
      [label("Hydra", [500, 500]), label("Crater", [505, 500])],
      IDENTITY,
      1,
      MAP_SIZE,
    );
    expect(placed.map((p) => p.visible)).toEqual([true, false]);
  });

  it("shows both once zooming separates them", () => {
    const placed = placeLabels(
      [label("Hydra", [500, 500]), label("Crater", [505, 500])],
      { k: 8, x: -3500, y: -3500 },
      1,
      MAP_SIZE,
    );
    expect(placed.map((p) => p.visible)).toEqual([true, true]);
  });

  it("slides a label away from the edge", () => {
    const [placed] = placeLabels([label("Monoceros", [2, 500])], IDENTITY, 1, MAP_SIZE);
    expect(placed.x).toBeGreaterThan(2);
  });

  it("hides a label that has zoomed off the map", () => {
    const [placed] = placeLabels([label("Orion", [10, 10])], { k: 8, x: -4000, y: -4000 }, 1, MAP_SIZE);
    expect(placed.visible).toBe(false);
  });
});

describe("placeDirections", () => {
  const byLetter = (transform) =>
    Object.fromEntries(placeDirections(transform).map(({ letter, x, y }) => [letter, [x, y]]));
  const gap = (CENTER - SKY_RADIUS) / 2;

  it("puts each letter just outside its side of the plot", () => {
    const { N, E, S, W } = byLetter(IDENTITY);
    expect(N).toEqual([CENTER, CENTER - SKY_RADIUS - gap]);
    expect(S).toEqual([CENTER, CENTER + SKY_RADIUS + gap]);
    expect(E).toEqual([CENTER - SKY_RADIUS - gap, CENTER]);
    expect(W).toEqual([CENTER + SKY_RADIUS + gap, CENTER]);
  });

  it("follows the plot's edge when zoomed and dragged, at the same gap", () => {
    const { N, W } = byLetter({ k: 4, x: -1500, y: -1200 });
    expect(N).toEqual([CENTER * 4 - 1500, (CENTER - SKY_RADIUS) * 4 - 1200 - gap]);
    expect(W).toEqual([(CENTER + SKY_RADIUS) * 4 - 1500 + gap, CENTER * 4 - 1200]);
  });
});

describe("placeDirectionRing", () => {
  it("encloses the cardinal labels while following zoom and pan", () => {
    const transform = { k: 3, x: -120, y: 80 };
    const ring = placeDirectionRing(transform, 18);
    const directions = placeDirections(transform);

    expect([ring.cx, ring.cy]).toEqual([CENTER * 3 - 120, CENTER * 3 + 80]);
    expect(ring.innerRadius).toBe(SKY_RADIUS * transform.k);
    expect(ring.r).toBeGreaterThan(
      Math.max(...directions.map(({ x, y }) => Math.hypot(x - ring.cx, y - ring.cy))) + 9,
    );
    expect(ring.bandPath).toContain(`a${ring.innerRadius},${ring.innerRadius}`);
  });
});
