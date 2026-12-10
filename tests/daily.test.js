import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { CONSTELLATIONS } from "../src/game/constellations.js";
import { hashToUint32, mulberry32, pickTarget, rngForGuess } from "../src/game/daily.js";

describe("hashToUint32", () => {
  it("matches the published SHA-256 test vector", async () => {
    // SHA-256("abc") starts with ba7816bf.
    expect(await hashToUint32("abc")).toBe(0xba7816bf);
  });
});

describe("mulberry32", () => {
  it("repeats for the same seed, and differs for another", () => {
    const sequence = (seed) => {
      const rng = mulberry32(seed);
      return [rng(), rng(), rng()];
    };
    expect(sequence(1)).toEqual(sequence(1));
    expect(sequence(1)).not.toEqual(sequence(2));
  });

  it("stays between 0 and 1", () => {
    const rng = mulberry32(99);
    for (let i = 0; i < 10000; i++) {
      const value = rng();
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
    }
  });
});

describe("pickTarget", () => {
  it("gives the same target for the same seed", async () => {
    expect(await pickTarget("made-up-seed")).toBe(await pickTarget("made-up-seed"));
  });

  it("follows the permanent hash format", async () => {
    const seed = "made-up-seed";
    const digest = createHash("sha256").update(`${seed}:target`).digest();
    expect(await pickTarget(seed)).toBe(CONSTELLATIONS[digest.readUInt32BE(0) % 88]);
  });

  it("can reach all 88, about evenly", async () => {
    const counts = new Map(CONSTELLATIONS.map((abbr) => [abbr, 0]));
    for (let i = 0; i < 8800; i++) {
      const target = await pickTarget(`seed-${i}`);
      counts.set(target, counts.get(target) + 1);
    }
    const values = [...counts.values()];
    expect(Math.min(...values)).toBeGreaterThan(50);
    expect(Math.max(...values)).toBeLessThan(150);
  });
});

describe("rngForGuess", () => {
  it("gives each guess its own repeatable sequence", async () => {
    const first = async (seed, guess) => (await rngForGuess(seed, guess))();
    expect(await first("s", "ori")).toBe(await first("s", "ori"));
    expect(await first("s", "ori")).not.toBe(await first("s", "leo"));
    expect(await first("s", "ori")).not.toBe(await first("t", "ori"));
  });
});
