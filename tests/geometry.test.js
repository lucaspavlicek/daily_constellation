import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  aziAltToRaDec,
  gmstDegrees,
  haversine,
  mod,
  nadirOf,
  observerLocation,
  observerLocationForPlot,
  raDecToAziAlt,
} from "../src/game/geometry.js";

// Made by running the old Python functions, and astropy for sidereal time.
const refs = JSON.parse(
  readFileSync(new URL("./fixtures/geometry_refs.json", import.meta.url), "utf8"),
);
const radians = (degrees) => (degrees * Math.PI) / 180;

describe("matches the old Python code", () => {
  it("haversine", () => {
    for (const [a, b, c, d, expected] of refs.haversine) {
      expect(haversine(a, b, c, d)).toBeCloseTo(expected, 10);
    }
  });

  it("raDecToAziAlt", () => {
    for (const [sid, lat, ra, dec, azi, alt] of refs.toAziAlt) {
      const [gotAzi, gotAlt] = raDecToAziAlt(sid, lat, ra, dec);
      expect(gotAzi).toBeCloseTo(azi, 10);
      expect(gotAlt).toBeCloseTo(alt, 10);
    }
  });

  it("aziAltToRaDec", () => {
    for (const [sid, lat, azi, alt, ra, dec] of refs.toRaDec) {
      const [gotRa, gotDec] = aziAltToRaDec(sid, lat, azi, alt);
      expect(gotRa).toBeCloseTo(ra, 10);
      expect(gotDec).toBeCloseTo(dec, 10);
    }
  });
});

describe("known values from notebooks/test_geometry.ipynb", () => {
  const lat = radians(40.195203);
  const sid = radians(1.946264 * 15);
  const ra = radians(4.797572);
  const dec = radians(-9.854662);
  const alt = radians(90 - 54.905788);
  const azi = radians(209.8262);

  it("converts to azimuth and altitude", () => {
    const [gotAzi, gotAlt] = raDecToAziAlt(sid, lat, ra, dec);
    expect(gotAzi).toBeCloseTo(azi, 2);
    expect(gotAlt).toBeCloseTo(alt, 2);
  });

  it("converts to RA and Dec", () => {
    const [gotRa, gotDec] = aziAltToRaDec(sid, lat, azi, alt);
    expect(gotRa).toBeCloseTo(ra, 2);
    expect(gotDec).toBeCloseTo(dec, 2);
  });
});

describe("sidereal time and the caption", () => {
  it("matches astropy to within 0.01°", () => {
    for (const [ms, , degrees] of refs.gmst) {
      const difference = mod(gmstDegrees(ms) - degrees + 180, 360) - 180;
      expect(Math.abs(difference)).toBeLessThan(0.01);
    }
  });

  it("puts the observer at the zenith's declination, with longitude in range", () => {
    const { lat, lon } = observerLocation([radians(83), radians(10)], Date.UTC(2026, 0, 1));
    expect(lat).toBeCloseTo(10);
    expect(Math.abs(lon)).toBeLessThanOrEqual(180);
  });

  it("maps the opposite sky point to the antipodal Earth location", () => {
    const zenith = [radians(83), radians(10)];
    const ms = Date.UTC(2026, 0, 1);
    const up = observerLocation(zenith, ms);
    const down = observerLocation(nadirOf(zenith), ms);
    expect(down.lat).toBeCloseTo(-up.lat);
    expect(Math.abs(mod(down.lon - up.lon, 360))).toBeCloseTo(180);
  });

  it("keeps a plot's observer location based on its zenith", () => {
    const zenith = [radians(83), radians(10)];
    const plot = { zenith };
    const ms = Date.UTC(2026, 0, 1);

    expect(observerLocationForPlot(plot, ms)).toEqual(observerLocation(zenith, ms));
    expect(observerLocationForPlot(plot, ms)).not.toEqual(observerLocation(nadirOf(zenith), ms));
  });
});

describe("nadirOf", () => {
  it("points exactly away from the zenith", () => {
    const zenith = [1.2, 0.4];
    const [ra, dec] = nadirOf(zenith);
    expect(haversine(zenith[0], zenith[1], ra, dec)).toBeCloseTo(Math.PI);
  });
});
