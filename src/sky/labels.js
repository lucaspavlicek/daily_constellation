import { geoDistance } from "d3-geo";
import { MAP_SIZE, SKY_RADIUS } from "./projection.js";

const HALF_SKY = Math.PI / 2;
const FONT_PIXELS = 11;
const GAP_PIXELS = 3;
const CHARACTER_WIDTH = 0.56;

// Constellations whose centers are in this plot, with the pinned one first and
// then largest first, so the pinned label always gets its place. Their map
// positions are fixed for the plot, and only zooming moves them on screen.
export function labelsForPlot(constellations, projection, zenith, pinned = null) {
  return constellations
    .filter((c) => geoDistance(c.centerDegrees, zenith) < HALF_SKY)
    .map((c) => ({
      abbr: c.abbr,
      text: c.name,
      area: c.area,
      at: projection(c.centerDegrees),
      pinned: c.abbr === pinned,
    }))
    .sort((a, b) => b.pinned - a.pinned || b.area - a.area);
}

// Places labels largest first, hiding any that would overlap one already placed.
// Where the direction letters go: just outside the plot's edge, following it as it
// moves and zooms. North is up and east is on the left, because this looks up at the sky.
const DIRECTIONS = [["N", 0, -1], ["E", -1, 0], ["S", 0, 1], ["W", 1, 0]];
const DIRECTION_GAP = (MAP_SIZE / 2 - SKY_RADIUS) / 2;

export function placeDirections(transform) {
  const center = MAP_SIZE / 2;
  return DIRECTIONS.map(([letter, dx, dy]) => ({
    letter,
    x: (center + dx * SKY_RADIUS) * transform.k + transform.x + dx * DIRECTION_GAP,
    y: (center + dy * SKY_RADIUS) * transform.k + transform.y + dy * DIRECTION_GAP,
  }));
}

export function placeDirectionRing(transform, fontSize) {
  const center = MAP_SIZE / 2;
  const cx = center * transform.k + transform.x;
  const cy = center * transform.k + transform.y;
  const innerRadius = SKY_RADIUS * transform.k;
  const r = innerRadius + DIRECTION_GAP + fontSize / 2 + 2;
  const circle = (radius) =>
    `M${cx + radius},${cy}a${radius},${radius} 0 1,0 ${-2 * radius},0a${radius},${radius} 0 1,0 ${2 * radius},0Z`;

  return {
    cx,
    cy,
    r,
    innerRadius,
    bandPath: `${circle(r)}${circle(innerRadius)}`,
  };
}

export function placeLabels(labels, transform, unitsPerPixel, mapSize) {
  const fontSize = FONT_PIXELS * unitsPerPixel;
  const gap = GAP_PIXELS * unitsPerPixel;
  const placed = [];
  return labels.map((label) => {
    const halfWidth = (label.text.length * CHARACTER_WIDTH * fontSize) / 2 + gap;
    const halfHeight = fontSize / 2 + gap;
    const y = label.at[1] * transform.k + transform.y;
    // Slides labels near the sides inward, so the map's edge doesn't cut them off.
    const rawX = label.at[0] * transform.k + transform.x;
    const x = rawX > -halfWidth && rawX < mapSize + halfWidth
      ? Math.max(halfWidth, Math.min(mapSize - halfWidth, rawX))
      : rawX;
    const box = { left: x - halfWidth, right: x + halfWidth, top: y - halfHeight, bottom: y + halfHeight };
    const onMap = box.right > 0 && box.left < mapSize && box.bottom > 0 && box.top < mapSize;
    const overlaps = placed.some(
      (p) => box.left < p.right && box.right > p.left && box.top < p.bottom && box.bottom > p.top,
    );
    const visible = onMap && !overlaps;
    if (visible) placed.push(box);
    return { x, y, fontSize, visible };
  });
}
