import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CONSTELLATIONS } from "../src/game/constellations.js";

const data = JSON.parse(
  readFileSync(new URL("../public/data/constellations.json", import.meta.url), "utf8"),
);

describe("frozen constellation list", () => {
  it("has 88 unique, sorted abbreviations", () => {
    expect(CONSTELLATIONS).toHaveLength(88);
    expect(new Set(CONSTELLATIONS).size).toBe(88);
    expect(CONSTELLATIONS).toEqual([...CONSTELLATIONS].sort());
  });

  it("matches the exported data", () => {
    expect(data.map((c) => c.abbr)).toEqual([...CONSTELLATIONS]);
  });
});
