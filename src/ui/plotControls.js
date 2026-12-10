function button(parent, text, label, onClick) {
  const node = document.createElement("button");
  node.type = "button";
  node.textContent = text;
  node.setAttribute("aria-label", label);
  node.addEventListener("click", onClick);
  parent.append(node);
  return node;
}

export function createPlotControls(parent, { onPrevious, onNext, onToggleView }) {
  const controls = document.createElement("div");
  controls.className = "plot-controls";
  const previous = button(controls, "←", "Previous plot", onPrevious);
  const turn = document.createElement("span");
  turn.className = "plot-turn";
  controls.append(turn);
  const next = button(controls, "→", "Next plot", onNext);
  const toggle = button(controls, "", "Switch view", onToggleView);
  toggle.className = "view-toggle";
  parent.append(controls);

  return {
    update({ viewTurn, turns, view }) {
      controls.hidden = turns === 0;
      previous.disabled = viewTurn <= 1;
      next.disabled = viewTurn >= turns;
      turn.textContent = `Plot ${viewTurn} of ${turns}`;
      toggle.textContent = view === "zenith" ? "Show nadir" : "Show zenith";
    },
  };
}
