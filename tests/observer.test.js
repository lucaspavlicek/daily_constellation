import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { mulberry32 } from "../src/game/daily.js";
import { TWO_PI, mod, raDecToAziAlt } from "../src/game/geometry.js";
import { canSee, chooseObserver, plotForGuess } from "../src/game/observer.js";

const data = JSON.parse(
  readFileSync(new URL("../public/data/constellations.json", import.meta.url), "utf8"),
);
const centers = Object.fromEntries(data.map((c) => [c.abbr, c.center]));

describe("chooseObserver", () => {
  it("sees both centers for every pair of constellations", () => {
    let seed = 1;
    for (const a of data) {
      for (const b of data) {
        for (let i = 0; i < 3; i++) {
          const zenith = chooseObserver(a.center, b.center, mulberry32(seed++));
          if (!canSee(zenith, a.center) || !canSee(zenith, b.center)) {
            throw new Error(`${a.abbr} and ${b.abbr} failed with zenith ${zenith}`);
          }
        }
      }
    }
  });

  it("handles a guess equal to the target", () => {
    const zenith = chooseObserver(centers.ori, centers.ori, mulberry32(5));
    expect(canSee(zenith, centers.ori)).toBe(true);
  });

  it("handles near-opposite centers", () => {
    const target = [1, 0.5];
    const nearOpposite = [1 + Math.PI, -0.5 + 0.002];
    for (let seed = 0; seed < 200; seed++) {
      const zenith = chooseObserver(target, nearOpposite, mulberry32(seed));
      expect(canSee(zenith, target)).toBe(true);
      expect(canSee(zenith, nearOpposite)).toBe(true);
    }
  });

  it("handles centers close to a pole", () => {
    const nearPole = [0.3, Math.PI / 2 - 1e-6];
    const zenith = chooseObserver(nearPole, centers.ori, mulberry32(11));
    expect(zenith.every(Number.isFinite)).toBe(true);
    expect(canSee(zenith, nearPole)).toBe(true);
  });

  it("retries a point that rounding leaves on the 90° line", () => {
    // An altitude of exactly 0 puts this zenith one rounding step past the horizon,
    // which would make the mystery constellation count as missing the plot.
    const target = [0.6180339887, -0.7451223338];
    const values = [0.569840291, 0, 0.25, 0.5];
    const rng = () => values.shift();
    const zenith = chooseObserver(target, target, rng);
    expect(values).toHaveLength(0);
    expect(canSee(zenith, target)).toBe(true);
  });

  it("throws rather than looping forever when no observer exists", () => {
    // This generator always picks the side of the sky facing away from the guess.
    const target = [1, 0.5];
    const guess = [1 + Math.PI, -0.5 + 0.002];
    const awayFromGuess = mod(raDecToAziAlt(...target, ...guess)[0] + Math.PI, TWO_PI) / TWO_PI;
    expect(() => chooseObserver(target, guess, () => awayFromGuess)).toThrow("No observer found");
  });
});

describe("plotForGuess", () => {
  it("gives the same observer for the same seed and guess", async () => {
    const first = await plotForGuess("seed", "ori", "leo", centers);
    const second = await plotForGuess("seed", "ori", "leo", centers);
    expect(first).toEqual(second);
    expect(first.guess).toBe("leo");
  });

  it("doesn't depend on earlier guesses", async () => {
    await plotForGuess("seed", "ori", "cyg", centers);
    const later = await plotForGuess("seed", "ori", "leo", centers);
    expect(later).toEqual(await plotForGuess("seed", "ori", "leo", centers));
  });

  it("changes with the seed", async () => {
    const a = await plotForGuess("seed-a", "ori", "leo", centers);
    const b = await plotForGuess("seed-b", "ori", "leo", centers);
    expect(a.zenith).not.toEqual(b.zenith);
  });
});
