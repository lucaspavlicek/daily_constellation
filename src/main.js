import "./style.css";
import { pickTarget } from "./game/daily.js";
import { nadirOf, observerLocation, toDegrees } from "./game/geometry.js";
import { plotForGuess } from "./game/observer.js";
import { scoresAtTurn } from "./game/scoring.js";
import { fetchPuzzle } from "./puzzle.js";
import { UNPLAYED_COLOR, colorForScore } from "./sky/colors.js";
import { createSkyMap } from "./sky/skyMap.js";
import { formatGuessCount, formatLocation, pickerOptions } from "./ui/format.js";
import { createGuessPicker } from "./ui/guessPicker.js";
import { createGuide } from "./ui/guide.js";
import { createHistory } from "./ui/history.js";
import { renderLegend } from "./ui/legend.js";
import { createPlotControls } from "./ui/plotControls.js";
import { createVictory } from "./ui/victory.js";

// What the map shows before the first guess, when there's no observer yet.
const PLAIN_SKY_ZENITH = [0, 90];

async function loadJson(name) {
  const response = await fetch(`${import.meta.env.BASE_URL}data/${name}.json`);
  if (!response.ok) throw new Error(`Couldn't load ${name}.json`);
  return response.json();
}

function startGame({ puzzle, target, constellations, stars }) {
  const byAbbr = Object.fromEntries(constellations.map((c) => [c.abbr, c]));
  const centers = Object.fromEntries(constellations.map((c) => [c.abbr, c.center]));

  const state = {
    plots: [],
    viewTurn: 0,
    view: "zenith",
    selected: null,
    submitting: false,
    won: false,
  };

  const game = document.querySelector("#game");
  const mapArea = document.createElement("main");
  mapArea.className = "map-area";
  const panel = document.createElement("aside");
  panel.className = "side-panel";
  game.append(mapArea, panel);

  const caption = document.createElement("p");
  caption.className = "caption";
  panel.append(caption);

  const map = createSkyMap(mapArea, { constellations, stars, onTap: selectGuess });
  const controls = createPlotControls(panel, {
    onPrevious: () => showTurn(state.viewTurn - 1),
    onNext: () => showTurn(state.viewTurn + 1),
    onToggleView: () => {
      state.view = state.view === "zenith" ? "nadir" : "zenith";
      render();
    },
  });
  const picker = createGuessPicker(panel, {
    getOptions: (query) => {
      const turn = state.plots.length;
      return pickerOptions(constellations, scoresAtTurn(state.plots, turn, centers), turn, query);
    },
    onChoose: selectGuess,
    onSubmit: submitGuess,
  });
  const showResult = document.createElement("button");
  showResult.type = "button";
  showResult.className = "show-result";
  showResult.textContent = "Show result";
  showResult.addEventListener("click", openVictory);
  panel.append(showResult);
  const legend = renderLegend(panel);
  const history = createHistory(panel, { onShowTurn: showTurn });
  const victory = createVictory(document.body);

  const isGuessed = (abbr) => state.plots.some((plot) => plot.guess === abbr);

  function selectGuess(abbr) {
    if (state.won || isGuessed(abbr)) return;
    state.selected = abbr;
    render();
  }

  async function submitGuess() {
    const guess = state.selected;
    if (!guess || state.submitting || state.won) return;
    state.submitting = true;
    const plot = await plotForGuess(puzzle.seed, target, guess, centers);
    state.plots.push(plot);
    state.viewTurn = state.plots.length;
    state.view = "zenith";
    state.selected = null;
    state.submitting = false;
    state.won = guess === target;
    render();
    if (state.won) openVictory();
  }

  function showTurn(turn) {
    state.viewTurn = turn;
    render();
  }

  function openVictory() {
    victory.show({ constellation: byAbbr[target], guesses: state.plots.length, date: puzzle.date });
  }

  // The map only redraws when the plot changes, because a redraw resets the zoom.
  let drawnPlot = null;
  let location = null;

  function renderMap() {
    const key = `${state.viewTurn}:${state.view}`;
    if (key === drawnPlot) return;
    drawnPlot = key;

    const scores = scoresAtTurn(state.plots, state.viewTurn, centers);
    const plot = state.plots[state.viewTurn - 1];
    const colors = Object.fromEntries(
      Object.entries(scores).map(([abbr, score]) => [
        abbr,
        plot ? colorForScore(score) : UNPLAYED_COLOR,
      ]),
    );
    if (!plot) {
      map.draw({ zenith: PLAIN_SKY_ZENITH, view: "zenith", colors, showDirections: false });
      return;
    }
    const zenith = state.view === "zenith" ? plot.zenith : nadirOf(plot.zenith);
    location = observerLocation(zenith, Date.now());
    map.draw({ zenith: toDegrees(zenith), view: state.view, colors, pinned: plot.guess });
  }

  function renderCaption() {
    const plot = state.plots[state.viewTurn - 1];
    if (!plot) {
      caption.textContent = "Guess a constellation to get your first star map. Tap it on the map, or search below.";
      return;
    }
    const heading = document.createElement("strong");
    heading.textContent = `Turn ${state.viewTurn}: ${byAbbr[plot.guess].name}`;
    const direction = state.view === "zenith" ? "Overhead" : "Straight down";
    caption.replaceChildren(heading, ` · ${direction} from ${formatLocation(location)}`);
  }

  function render() {
    renderMap();
    map.select(state.selected);
    renderCaption();
    legend.hidden = state.plots.length === 0;
    controls.update({
      viewTurn: state.viewTurn,
      turns: state.plots.length,
      view: state.view,
    });
    picker.update({
      selectedName: state.selected ? byAbbr[state.selected].name : "",
      canSubmit: Boolean(state.selected) && !state.submitting,
      hidden: state.won,
    });
    showResult.hidden = !state.won;
    showResult.textContent = `Show result (${formatGuessCount(state.plots.length)})`;
    history.update({
      guesses: state.plots.map((plot) => byAbbr[plot.guess].name),
      viewTurn: state.viewTurn,
    });
  }

  render();
}

// Set up first, so How to Play still works if the game can't load.
createGuide({
  game: document.querySelector("#game"),
  guide: document.querySelector("#guide"),
  gameTab: document.querySelector("#game-tab"),
  guideTab: document.querySelector("#guide-tab"),
});

try {
  const [puzzle, constellations, stars] = await Promise.all([
    fetchPuzzle(),
    loadJson("constellations"),
    loadJson("stars"),
  ]);
  const target = await pickTarget(puzzle.seed);
  startGame({ puzzle, target, constellations, stars });
} catch (error) {
  // Browsers only allow the game's hashing on HTTPS or localhost, so reloading won't help.
  document.querySelector("#game").textContent = window.isSecureContext
    ? "Something went wrong loading the game. Please reload the page."
    : "The game needs a secure connection. Please open this page with https://.";
  throw error;
}
