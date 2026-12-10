import guideContent from "../../how-to-play.md";
import { GUIDE_TAB_ID, guideTarget } from "./guideRoute.js";

const { html, sections } = guideContent;
const ON_COMPUTER = window.matchMedia("(min-width: 800px)");

function createContents(parent) {
  const details = document.createElement("details");
  details.className = "guide-contents";
  // Always open beside the text on a computer. On a phone it stays out of the way.
  details.open = ON_COMPUTER.matches;
  ON_COMPUTER.addEventListener("change", (event) => {
    details.open = event.matches;
  });
  const summary = document.createElement("summary");
  summary.textContent = "Table of Contents";
  const list = document.createElement("ul");
  for (const { id, title } of sections) {
    const item = document.createElement("li");
    const link = document.createElement("a");
    link.href = `#${id}`;
    link.innerHTML = title;
    link.addEventListener("click", () => {
      if (!ON_COMPUTER.matches) details.open = false;
    });
    item.append(link);
    list.append(item);
  }
  details.append(summary, list);
  parent.append(details);
}

function createText(parent) {
  const text = document.createElement("article");
  text.className = "guide-text";
  const inner = document.createElement("div");
  inner.className = "guide-column";
  inner.innerHTML = html;
  text.append(inner);
  parent.append(text);
  return text;
}

// Switches between the game and How to Play from the URL hash, so the back button
// and links to a section work. The game stays in the page, which keeps its state.
export function createGuide({ game, guide, gameTab, guideTab }) {
  guideTab.href = `#${GUIDE_TAB_ID}`;
  const text = createText(guide);
  createContents(guide);

  function route() {
    const target = guideTarget(location.hash, sections);
    game.hidden = Boolean(target);
    guide.hidden = !target;
    if (target) {
      gameTab.removeAttribute("aria-current");
      guideTab.setAttribute("aria-current", "page");
      // Set by hand, because a section can't be scrolled to while it's hidden.
      if (target.id) document.getElementById(target.id).scrollIntoView();
      else text.scrollTop = 0;
    } else {
      guideTab.removeAttribute("aria-current");
      gameTab.setAttribute("aria-current", "page");
    }
  }

  window.addEventListener("hashchange", route);
  route();
}
