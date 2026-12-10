import { rngForGuess } from "./daily.js";
import {
  HALF_PI,
  TWO_PI,
  aziAltToRaDec,
  haversine,
  raDecToAziAlt,
} from "./geometry.js";

const MAX_ATTEMPTS = 1_000_000;

export function canSee(zenith, center) {
  return haversine(center[0], center[1], zenith[0], zenith[1]) < HALF_PI;
}

// target and guess are [ra, dec] centers. Returns a zenith [ra, dec] that can see
// both, chosen evenly from the part of the sky that can.
export function chooseObserver(target, guess, rng) {
  const [ra1, dec1] = target;
  const [ra2, dec2] = guess;
  const [azi2, alt2] = raDecToAziAlt(ra1, dec1, ra2, dec2);
  const maxAlt = Math.min(Math.PI - haversine(ra1, dec1, ra2, dec2), HALF_PI);

  for (let i = 0; i < MAX_ATTEMPTS; i++) {
    const azi = TWO_PI * rng();
    const alt = Math.asin(rng() * Math.sin(maxAlt));
    if (haversine(azi, alt, azi2, alt2) < HALF_PI) {
      const zenith = aziAltToRaDec(ra1, dec1, azi, alt);
      // Rounding could leave a point on the 90° line just outside. Scoring would
      // then count the mystery constellation as missing, so try again.
      if (canSee(zenith, target) && canSee(zenith, guess)) return zenith;
    }
  }
  throw new Error("No observer found");
}

// One turn's plot. centers maps each abbreviation to its [ra, dec].
export async function plotForGuess(seed, target, guess, centers) {
  const rng = await rngForGuess(seed, guess);
  return { guess, zenith: chooseObserver(centers[target], centers[guess], rng) };
}
