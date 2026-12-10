import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CONSTELLATIONS } from "../src/game/constellations.js";
import { hashToUint32, mulberry32, pickTarget } from "../src/game/daily.js";
import { nadirOf } from "../src/game/geometry.js";
import { plotForGuess } from "../src/game/observer.js";
import { scoresAtTurn } from "../src/game/scoring.js";
import { GUESSED_COLOR, MISSED_COLORS, colorForScore } from "../src/sky/colors.js";

const data = JSON.parse(
  readFileSync(new URL("../public/data/constellations.json", import.meta.url), "utf8"),
);
const centers = Object.fromEntries(data.map((c) => [c.abbr, c.center]));

// A zenith on top of the constellation sees it, and one opposite it doesn't.
const seeing = (abbr, guess) => ({ guess, zenith: centers[abbr] });
const missing = (abbr, guess) => ({ guess, zenith: nadirOf(centers[abbr]) });

describe("scoresAtTurn", () => {
  it("counts plots seen and missed", () => {
    const plots = [seeing("ori", "leo"), missing("ori", "cyg"), seeing("ori", "lyr")];
    expect(scoresAtTurn(plots, 3, centers).ori).toEqual({ count: 2, missed: 1, guessed: false });
  });

  it("starts with nothing missed before any guess", () => {
    const scores = scoresAtTurn([], 0, centers);
    expect(Object.keys(scores)).toHaveLength(88);
    expect(Object.values(scores).every((s) => s.missed === 0 && !s.guessed)).toBe(true);
  });

  it("shows an earlier turn as it was, ignoring later plots", () => {
    const plots = [seeing("ori", "leo"), missing("ori", "cyg")];
    expect(scoresAtTurn(plots, 1, centers).ori.missed).toBe(0);
    expect(scoresAtTurn(plots, 2, centers).ori.missed).toBe(1);
  });

  it("marks a guess only from its own turn onward", () => {
    const plots = [seeing("ori", "leo"), seeing("ori", "cyg")];
    expect(scoresAtTurn(plots, 1, centers).cyg.guessed).toBe(false);
    expect(scoresAtTurn(plots, 2, centers).cyg.guessed).toBe(true);
    expect(scoresAtTurn(plots, 2, centers).leo.guessed).toBe(true);
  });
});

describe("colorForScore", () => {
  it("caps the color at 4 or more plots missed", () => {
    const plots = Array.from({ length: 6 }, (_, i) => missing("ori", CONSTELLATIONS[i]));
    const color = (turn) => colorForScore(scoresAtTurn(plots, turn, centers).ori);
    expect(color(3)).toBe(MISSED_COLORS[3]);
    expect(color(4)).toBe(MISSED_COLORS[4]);
    expect(color(6)).toBe(MISSED_COLORS[4]);
  });

  it("uses gray for a guess, whatever it has missed", () => {
    expect(colorForScore({ missed: 3, guessed: true })).toBe(GUESSED_COLOR);
    expect(colorForScore({ missed: 0, guessed: false })).toBe(MISSED_COLORS[0]);
  });
});

describe("full games with real data", () => {
  it("never rules out the mystery constellation, on any target", async () => {
    for (let game = 0; game < 200; game++) {
      const seed = `game-${game}`;
      const target = await pickTarget(seed);
      const rng = mulberry32(await hashToUint32(`order:${seed}`));
      const order = [...CONSTELLATIONS].sort(() => rng() - 0.5);
      const plots = [];
      for (const guess of order) {
        plots.push(await plotForGuess(seed, target, guess, centers));
        const scores = scoresAtTurn(plots, plots.length, centers);
        expect(scores[target].missed).toBe(0);
        if (guess === target) break;
      }
      expect(plots.at(-1).guess).toBe(target);
    }
  });
});
