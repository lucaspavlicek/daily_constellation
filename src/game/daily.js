// Everything random comes from the daily seed. Math.random() can't be seeded, so
// never use it for game logic.
import { CONSTELLATIONS } from "./constellations.js";

const encoder = new TextEncoder();

export async function hashToUint32(text) {
  const digest = await crypto.subtle.digest("SHA-256", encoder.encode(text));
  return new DataView(digest).getUint32(0);
}

export function mulberry32(seed) {
  let a = seed;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// This input format and the modulo decide each day's answer, so they can't
// change after launch.
export async function pickTarget(seed) {
  return CONSTELLATIONS[(await hashToUint32(`${seed}:target`)) % CONSTELLATIONS.length];
}

// Each guess gets its own generator, so a plot doesn't depend on earlier guesses.
export async function rngForGuess(seed, guess) {
  return mulberry32(await hashToUint32(`${seed}:${guess}`));
}
