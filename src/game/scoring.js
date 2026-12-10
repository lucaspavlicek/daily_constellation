import { CONSTELLATIONS } from "./constellations.js";
import { canSee } from "./observer.js";

// How every constellation stands as of a turn, counting from 1. plots is the
// full list of { guess, zenith } in order. Later plots are ignored, so going back
// to turn 3 shows turn 3's scores.
//
// Returns { abbr: { count, missed, guessed } }. Anything with missed > 0 can't be
// the answer, because the mystery constellation appears in every plot.
export function scoresAtTurn(plots, turn, centers) {
  const shown = plots.slice(0, turn);
  const guessed = new Set(shown.map((plot) => plot.guess));
  return Object.fromEntries(
    CONSTELLATIONS.map((abbr) => {
      const count = shown.filter((plot) => canSee(plot.zenith, centers[abbr])).length;
      return [abbr, { count, missed: shown.length - count, guessed: guessed.has(abbr) }];
    }),
  );
}
