export function createHistory(parent, { onShowTurn }) {
  const details = document.createElement("details");
  details.className = "history";
  // Collapsed on a phone, where there's little room.
  details.open = window.matchMedia("(min-width: 800px)").matches;
  const summary = document.createElement("summary");
  const list = document.createElement("ol");
  list.reversed = true;
  details.append(summary, list);
  parent.append(details);

  list.addEventListener("click", (event) => {
    const turn = event.target.closest("button")?.dataset.turn;
    if (turn) onShowTurn(Number(turn));
  });

  return {
    update({ guesses, viewTurn }) {
      details.hidden = guesses.length === 0;
      summary.textContent = `Guesses (${guesses.length})`;
      list.replaceChildren(
        ...guesses
          .map((name, i) => {
            const item = document.createElement("li");
            const show = document.createElement("button");
            show.type = "button";
            show.dataset.turn = i + 1;
            show.textContent = name;
            if (i + 1 === viewTurn) show.setAttribute("aria-current", "true");
            item.append(show);
            return item;
          })
          .reverse(),
      );
    },
  };
}
