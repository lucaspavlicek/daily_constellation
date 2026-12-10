import { describe, expect, it } from "vitest";
import {
  formatGuessCount,
  formatLocation,
  formatPuzzleDate,
  pickerOptions,
} from "../src/ui/format.js";

const constellations = [
  { abbr: "ori", name: "Orion", englishName: "The Hunter" },
  { abbr: "boo", name: "Boötes", englishName: "The Herdsman" },
  { abbr: "and", name: "Andromeda", englishName: "The Princess of Ethiopia" },
];
const score = (count, guessed = false) => ({ count, missed: 2 - count, guessed });
const scores = { ori: score(2), boo: score(1), and: score(0, true) };
const abbrs = (query) => pickerOptions(constellations, scores, 2, query).map((o) => o.abbr);

describe("pickerOptions", () => {
  it("leaves out guesses and sorts by name", () => {
    expect(abbrs("")).toEqual(["boo", "ori"]);
  });

  it("shows the old site's row format", () => {
    expect(pickerOptions(constellations, scores, 2, "ori")[0].label).toBe("Orion (ori) [2/2]");
  });

  it("finds names without typing accents or matching case", () => {
    expect(abbrs("bootes")).toEqual(["boo"]);
    expect(abbrs("ORI")).toEqual(["ori"]);
  });

  it("finds abbreviations and English names", () => {
    expect(abbrs("hunter")).toEqual(["ori"]);
    expect(abbrs("boo")).toEqual(["boo"]);
  });

  it("ranks a name that starts with the search above one that contains it", () => {
    const list = [
      { abbr: "cha", name: "Chamaeleon", englishName: "The Chameleon" },
      { abbr: "lmi", name: "Leo Minor", englishName: "The Little Lion" },
      { abbr: "leo", name: "Leo", englishName: "The Lion" },
    ];
    const all = { cha: score(0), lmi: score(0), leo: score(0) };
    const search = (query) => pickerOptions(list, all, 2, query).map((o) => o.abbr);
    expect(search("leo")).toEqual(["leo", "lmi", "cha"]);
    expect(search("minor")).toEqual(["lmi"]);
    expect(search("lion")).toEqual(["leo", "lmi"]);
  });

  it("returns nothing for no match", () => {
    expect(abbrs("zzz")).toEqual([]);
  });
});

describe("formatting", () => {
  it("writes hemispheres on coordinates", () => {
    expect(formatLocation({ lat: 12.345, lon: -67.891 })).toBe("12.35°N, 67.89°W");
    expect(formatLocation({ lat: -1, lon: 2 })).toBe("1.00°S, 2.00°E");
  });

  it("writes the puzzle date in UTC, whatever the player's time zone", () => {
    expect(formatPuzzleDate("2026-12-10")).toBe("December 10, 2026");
    expect(formatPuzzleDate("2026-01-01")).toBe("January 1, 2026");
  });

  it("gets the guess count's grammar right", () => {
    expect(formatGuessCount(1)).toBe("1 guess");
    expect(formatGuessCount(5)).toBe("5 guesses");
  });
});
