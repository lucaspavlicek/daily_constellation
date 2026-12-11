import { geoArea, geoPath } from "d3-geo";
import { select } from "d3-selection";
import { zoom as d3Zoom, zoomIdentity } from "d3-zoom";
import { PLOT_RING_COLORS, SKY_COLORS } from "./colors.js";
import { labelsForPlot, placeDirections, placeDirectionRing, placeLabels } from "./labels.js";
import { MAP_SIZE, SKY_RADIUS, makeProjection } from "./projection.js";
import { starBins } from "./stars.js";

const SVG_NS = "http://www.w3.org/2000/svg";
const MAX_ZOOM = 8;
const STAR_REFERENCE_WIDTH = 700;

function element(parent, tag, attributes = {}) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
  parent.appendChild(node);
  return node;
}

function radiansToDegrees([ra, dec]) {
  const lon = (((ra * 180) / Math.PI + 180) % 360) - 180;
  return [lon, (dec * 180) / Math.PI];
}

export function createSkyMap(container, { constellations, stars, onTap }) {
  const prepared = constellations.map((c) => ({
    ...c,
    centerDegrees: radiansToDegrees(c.center),
    area: geoArea(c.boundary),
  }));
  const borders = {
    type: "MultiLineString",
    coordinates: constellations.flatMap((c) => c.boundary.coordinates.flat()),
  };
  const lines = {
    type: "MultiLineString",
    coordinates: constellations.flatMap((c) => c.lines.coordinates),
  };

  const svg = element(container, "svg", {
    viewBox: `0 0 ${MAP_SIZE} ${MAP_SIZE}`,
    class: "sky-map",
    role: "img",
    "aria-label": "Star map",
  });
  const layers = element(svg, "g");
  const sky = element(layers, "circle", {
    cx: MAP_SIZE / 2,
    cy: MAP_SIZE / 2,
    r: SKY_RADIUS,
  });
  const fills = element(layers, "g", { class: "fills" });
  const fillPaths = new Map(
    prepared.map((c) => [c.abbr, element(fills, "path", { "data-abbr": c.abbr })]),
  );
  fills.addEventListener("click", (event) => {
    const abbr = event.target.getAttribute("data-abbr");
    if (abbr) onTap?.(abbr);
  });
  const borderPath = element(layers, "path", { class: "borders" });
  const selectionPath = element(layers, "path", { class: "selection" });
  const lineCasing = element(layers, "path", { class: "line-casing" });
  const linePath = element(layers, "path", { class: "lines" });
  const starLayer = element(layers, "g", { class: "stars" });
  const rim = element(layers, "circle", {
    class: "rim",
    cx: MAP_SIZE / 2,
    cy: MAP_SIZE / 2,
    r: SKY_RADIUS,
  });
  const directionBand = element(svg, "path", {
    class: "direction-band",
    "fill-rule": "evenodd",
    "aria-hidden": "true",
  });
  const directionRing = element(svg, "circle", {
    class: "direction-ring",
    "aria-hidden": "true",
  });
  // Outside the zoomed group, so the letters keep their size and only move.
  const directionLayer = element(svg, "g", { class: "directions", "aria-hidden": "true" });
  const directionNodes = placeDirections(zoomIdentity).map(({ letter }) => {
    const node = element(directionLayer, "text");
    node.textContent = letter;
    return node;
  });
  // Outside the zoomed group, so labels keep their size and only move.
  const labelLayer = element(svg, "g", { class: "labels" });

  let labels = [];
  let labelNodes = [];
  let starNodes = [];
  let transform = zoomIdentity;
  let path = null;
  let selected = null;

  // The map is square, so its shorter side sets its size on screen.
  function mapPixels() {
    return Math.min(svg.clientWidth, svg.clientHeight) || MAP_SIZE;
  }

  function unitsPerPixel() {
    return MAP_SIZE / mapPixels();
  }

  function updateSelection() {
    const boundary = prepared.find((c) => c.abbr === selected)?.boundary;
    selectionPath.setAttribute("d", (boundary && path?.(boundary)) ?? "");
  }

  function updateLabels() {
    const placed = placeLabels(labels, transform, unitsPerPixel(), MAP_SIZE);
    placed.forEach(({ x, y, fontSize, visible }, i) => {
      const node = labelNodes[i];
      if (visible) {
        node.setAttribute("x", x.toFixed(1));
        node.setAttribute("y", y.toFixed(1));
        node.setAttribute("font-size", fontSize.toFixed(1));
        node.removeAttribute("display");
      } else {
        node.setAttribute("display", "none");
      }
    });
  }

  function updateDirections() {
    placeDirections(transform).forEach(({ x, y }, i) => {
      directionNodes[i].setAttribute("x", x.toFixed(1));
      directionNodes[i].setAttribute("y", y.toFixed(1));
    });
  }

  function updateDirectionRing() {
    const fontSize = Number(directionLayer.getAttribute("font-size"));
    const ring = placeDirectionRing(transform, fontSize);
    directionRing.setAttribute("cx", ring.cx.toFixed(1));
    directionRing.setAttribute("cy", ring.cy.toFixed(1));
    directionRing.setAttribute("r", ring.r.toFixed(1));
    directionBand.setAttribute("d", ring.bandPath);
  }

  function updateDirectionSize() {
    const pixels = Math.max(13, Math.min(20, mapPixels() * 0.035));
    directionLayer.setAttribute("font-size", (pixels * unitsPerPixel()).toFixed(1));
    updateDirectionRing();
  }

  function updateStarSizes() {
    const scale = Math.max(0.65, Math.min(1.15, mapPixels() / STAR_REFERENCE_WIDTH));
    for (const { halo, dot, diameter } of starNodes) {
      halo.style.strokeWidth = `${diameter * scale + 1.4}px`;
      dot.style.strokeWidth = `${diameter * scale}px`;
    }
  }

  const zoomBehavior = d3Zoom()
    .scaleExtent([1, MAX_ZOOM])
    .translateExtent([[0, 0], [MAP_SIZE, MAP_SIZE]])
    .clickDistance(4)
    .on("zoom", (event) => {
      transform = event.transform;
      layers.setAttribute("transform", transform.toString());
      updateDirections();
      updateDirectionRing();
      updateLabels();
    });
  select(svg).call(zoomBehavior).on("dblclick.zoom", null);

  new ResizeObserver(() => {
    updateStarSizes();
    updateDirectionSize();
    updateLabels();
  }).observe(svg);

  // plot: { zenith: [raDegrees, decDegrees], view: "zenith" | "nadir",
  //         colors: { abbr: color }, pinned: abbr to always label, or null,
  //         showDirections: false when there's no observer for them to apply to }
  function draw({ zenith, view, colors, pinned = null, showDirections = true }) {
    const lon = ((zenith[0] + 180) % 360) - 180;
    const center = [lon, zenith[1]];
    const projection = makeProjection(zenith);
    path = geoPath(projection);

    sky.setAttribute("fill", SKY_COLORS[view]);
    directionLayer.toggleAttribute("hidden", !showDirections);
    directionRing.toggleAttribute("hidden", !showDirections);
    directionBand.toggleAttribute("hidden", !showDirections);
    directionRing.setAttribute("stroke", PLOT_RING_COLORS[view]);
    directionBand.setAttribute("fill", PLOT_RING_COLORS[view]);
    for (const c of prepared) {
      const node = fillPaths.get(c.abbr);
      node.setAttribute("d", path(c.boundary) ?? "");
      node.setAttribute("fill", colors[c.abbr]);
    }
    borderPath.setAttribute("d", path(borders) ?? "");
    const lineData = path(lines) ?? "";
    lineCasing.setAttribute("d", lineData);
    linePath.setAttribute("d", lineData);

    starLayer.replaceChildren();
    starNodes = starBins(stars, projection, center).map(({ d, diameter }) => ({
      diameter,
      halo: element(starLayer, "path", { d, class: "star-halo" }),
      dot: element(starLayer, "path", { d, class: "star-dot" }),
    }));

    labels = labelsForPlot(prepared, projection, center, pinned);
    labelLayer.replaceChildren();
    labelNodes = labels.map((label) => {
      const node = element(labelLayer, "text", label.pinned ? { class: "pinned" } : {});
      node.textContent = label.text;
      return node;
    });

    updateSelection();
    updateStarSizes();
    updateDirectionSize();
    // Each plot has a different center, so zoom starts over.
    select(svg).call(zoomBehavior.transform, zoomIdentity);
    updateLabels();
  }

  function select_(abbr) {
    selected = abbr;
    updateSelection();
  }

  return { draw, select: select_ };
}
