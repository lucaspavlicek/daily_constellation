// Coordinate math. Angles are in radians unless a name says degrees.
export const TWO_PI = 2 * Math.PI;
export const HALF_PI = Math.PI / 2;

export const mod = (x, m) => ((x % m) + m) % m;

const clampUnit = (x) => Math.max(-1, Math.min(1, x));

export function haversine(ra1, dec1, ra2, dec2) {
  const a =
    Math.sin((dec2 - dec1) / 2) ** 2 +
    Math.cos(dec1) * Math.cos(dec2) * Math.sin((ra2 - ra1) / 2) ** 2;
  return 2 * Math.asin(Math.sqrt(a));
}

export function raDecToAziAlt(sid, lat, ra, dec) {
  const ha = sid - ra;
  const sinAlt = Math.sin(dec) * Math.sin(lat) + Math.cos(dec) * Math.cos(lat) * Math.cos(ha);
  const alt = Math.asin(clampUnit(sinAlt));
  const y = -Math.sin(ha) * Math.cos(dec);
  const x = Math.sin(dec) * Math.cos(lat) - Math.cos(dec) * Math.sin(lat) * Math.cos(ha);
  return [mod(Math.atan2(y, x), TWO_PI), alt];
}

export function aziAltToRaDec(sid, lat, azi, alt) {
  const sinDec = Math.sin(alt) * Math.sin(lat) + Math.cos(alt) * Math.cos(lat) * Math.cos(azi);
  const dec = Math.asin(clampUnit(sinDec));
  const y = (-Math.sin(azi) * Math.cos(alt)) / Math.cos(dec);
  const x = (Math.sin(alt) - Math.sin(dec) * Math.sin(lat)) / (Math.cos(dec) * Math.cos(lat));
  return [mod(sid - Math.atan2(y, x), TWO_PI), dec];
}

// The point directly opposite a zenith, which is what the nadir view looks at.
export function nadirOf([ra, dec]) {
  return [mod(ra + Math.PI, TWO_PI), -dec];
}

export function toDegrees([ra, dec]) {
  return [(ra * 180) / Math.PI, (dec * 180) / Math.PI];
}

export function gmstDegrees(ms) {
  const days = (ms / 1000 - 946728000) / 86400; // days since J2000
  return mod(18.697374558 + 24.06570982441908 * days, 24) * 15;
}

// Where on Earth this point of the sky is overhead at this moment. Only used for
// the caption, because the map is drawn directly from RA and Dec.
export function observerLocation(zenith, ms) {
  const [raDegrees, lat] = toDegrees(zenith);
  return { lat, lon: mod(raDegrees - gmstDegrees(ms) + 180, 360) - 180 };
}

export function observerLocationForPlot(plot, ms) {
  return observerLocation(plot.zenith, ms);
}
