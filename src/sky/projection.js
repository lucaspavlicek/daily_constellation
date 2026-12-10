import { geoStereographic } from "d3-geo";

export const MAP_SIZE = 1000;
// Leaves a margin around the sky for the direction letters.
export const SKY_RADIUS = 460;

// Looks up at the sky from below, so it's flipped compared with a globe.
export function makeProjection([raDegrees, decDegrees]) {
  return geoStereographic()
    .rotate([-raDegrees, -decDegrees])
    .clipAngle(90)
    .reflectX(true)
    .scale(SKY_RADIUS)
    .translate([MAP_SIZE / 2, MAP_SIZE / 2]);
}
