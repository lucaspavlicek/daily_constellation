import { geoDistance } from "d3-geo";

const HALF_SKY = Math.PI / 2;

// Diameter in screen pixels on a map 700 px wide, by whole magnitude from -2 up.
const DIAMETERS = [7, 6.2, 5.4, 4.6, 3.8, 3, 2.3, 1.7, 1.2];

// Each star is a tiny line with round caps, grouped into one path per size. A
// non-scaling stroke then keeps stars the same size at any zoom, using a few
// elements rather than hundreds and no per-star work while zooming.
export function starBins(stars, projection, zenith) {
  const paths = DIAMETERS.map(() => []);
  for (const [lon, lat, magnitude] of stars) {
    if (geoDistance([lon, lat], zenith) >= HALF_SKY) continue;
    const [x, y] = projection([lon, lat]);
    const bin = Math.min(DIAMETERS.length - 1, Math.max(0, Math.floor(magnitude) + 2));
    paths[bin].push(`M${x.toFixed(1)} ${y.toFixed(1)}h.01`);
  }
  // Faintest first, so bright stars are drawn on top.
  return DIAMETERS.map((diameter, bin) => ({ diameter, d: paths[bin].join("") })).reverse();
}
