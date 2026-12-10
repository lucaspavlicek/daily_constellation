import { GUESSED_COLOR, MISSED_COLORS } from "../sky/colors.js";

const LABELS = ["0", "1", "2", "3", "4+"];

export function renderLegend(parent) {
  const legend = document.createElement("div");
  legend.className = "legend";
  const title = document.createElement("span");
  title.className = "legend-title";
  title.textContent = "Plots missed:";
  const entries = [
    ...MISSED_COLORS.map((color, i) => [color, LABELS[i]]),
    [GUESSED_COLOR, "Guessed"],
  ];
  const list = document.createElement("ul");
  for (const [color, label] of entries) {
    const item = document.createElement("li");
    const chip = document.createElement("span");
    chip.className = "chip";
    chip.style.background = color;
    item.append(chip, label);
    list.append(item);
  }
  const hint = document.createElement("p");
  hint.className = "legend-hint";
  hint.textContent = "Only light green constellations can still be the answer.";
  legend.append(title, list, hint);
  parent.append(legend);
  return legend;
}
