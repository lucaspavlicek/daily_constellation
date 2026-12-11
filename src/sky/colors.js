// Every map color lives here so they're easy to change. See PLAN.md section 9.
export const MISSED_COLORS = ["#7ad151", "#21918c", "#31688e", "#414487", "#440154"];
export const GUESSED_COLOR = "#3f424d";
// Every constellation before the first guess, when there's nothing to show yet.
export const UNPLAYED_COLOR = "#1a2038";
export const SKY_COLORS = { zenith: "#0a1030", nadir: "#201408" };
export const PLOT_RING_COLORS = { zenith: "#36529a", nadir: "#9b653b" };

export function colorForMissed(missed) {
  return MISSED_COLORS[Math.min(missed, MISSED_COLORS.length - 1)];
}

// The fill for one constellation's score from scoresAtTurn.
export function colorForScore({ missed, guessed }) {
  return guessed ? GUESSED_COLOR : colorForMissed(missed);
}
