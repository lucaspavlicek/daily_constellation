// Words shown to the player, kept apart from the page so they can be tested.

export function formatLocation({ lat, lon }) {
  const northSouth = lat >= 0 ? "N" : "S";
  const eastWest = lon >= 0 ? "E" : "W";
  return `${Math.abs(lat).toFixed(2)}°${northSouth}, ${Math.abs(lon).toFixed(2)}°${eastWest}`;
}

// The date comes from the seed response, because a game can finish after midnight.
export function formatPuzzleDate(date) {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}

export function formatGuessCount(count) {
  return count === 1 ? "1 guess" : `${count} guesses`;
}

const fold = (text) => text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

// How well a search matches, lower being better, so "leo" finds Leo before
// Chamaeleon. Returns null for no match.
function matchRank(constellation, search) {
  const name = fold(constellation.name);
  if (name === search || constellation.abbr === search) return 0;
  if (name.startsWith(search)) return 1;
  if (name.split(" ").some((word) => word.startsWith(search))) return 2;
  if (constellation.abbr.startsWith(search)) return 3;
  if (name.includes(search)) return 4;
  return fold(constellation.englishName).includes(search) ? 5 : null;
}

// The picker's rows: everything not yet guessed, sorted by name, with the best
// matches first during a search. The search also covers abbreviations and English
// names, and treats "Bootes" as "Boötes".
export function pickerOptions(constellations, scores, turn, query) {
  const search = fold(query.trim());
  return constellations
    .filter((c) => !scores[c.abbr].guessed)
    .map((c) => ({ c, rank: search ? matchRank(c, search) : 0 }))
    .filter(({ rank }) => rank !== null)
    .sort((a, b) => a.rank - b.rank || a.c.name.localeCompare(b.c.name))
    .map(({ c }) => ({
      abbr: c.abbr,
      label: `${c.name} (${c.abbr}) [${scores[c.abbr].count}/${turn}]`,
      score: scores[c.abbr],
    }));
}
