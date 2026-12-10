import { formatGuessCount, formatPuzzleDate } from "./format.js";

const IMAGE_BASE = "https://noirlab.edu/public/media/archives/lineart/original";
const PAGE_BASE = "https://noirlab.edu/public/education/constellations";

export function createVictory(parent) {
  const dialog = document.createElement("dialog");
  dialog.className = "victory";
  parent.append(dialog);

  function show({ constellation, guesses, date }) {
    const title = document.createElement("h2");
    title.textContent = `You found ${constellation.name} in ${formatGuessCount(guesses)}!`;

    const english = document.createElement("p");
    english.textContent = constellation.englishName;

    const figure = document.createElement("figure");
    const image = document.createElement("img");
    image.src = `${IMAGE_BASE}/${constellation.noirlabSlug}-outline.png`;
    image.alt = `Line drawing of ${constellation.name}`;
    // If the image can't load, the name and link are still enough.
    image.addEventListener("error", () => figure.remove());
    const credit = document.createElement("figcaption");
    credit.textContent = "Image credit: NOIRLab";
    figure.append(image, credit);

    const more = document.createElement("a");
    more.href = `${PAGE_BASE}/${constellation.noirlabPageSlug}/`;
    more.target = "_blank";
    more.rel = "noopener";
    more.textContent = `More about ${constellation.name}`;

    const puzzleDate = document.createElement("p");
    puzzleDate.textContent = `Puzzle date: ${formatPuzzleDate(date)}`;

    const close = document.createElement("button");
    close.type = "button";
    close.textContent = "View the maps";
    close.autofocus = true;
    close.addEventListener("click", () => dialog.close());

    dialog.replaceChildren(title, english, figure, more, puzzleDate, close);
    if (!dialog.open) dialog.showModal();
  }

  return { show };
}
