import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import guide from "../how-to-play.md";
import { GUIDE_TAB_ID, guideTarget } from "../src/ui/guideRoute.js";

describe("How to Play", () => {
  it("turns each top heading into a section with its own address", () => {
    const ids = guide.sections.map((section) => section.id);
    expect(guide.sections.map((section) => section.title)).toEqual([
      "Quick Start Guide",
      "Choosing the Constellation",
      "About the Plots",
      "Navigating through Previous Plots",
      "Strategies",
      "Source Code",
    ]);
    expect(new Set([...ids, GUIDE_TAB_ID]).size).toBe(ids.length + 1);
    for (const id of ids) expect(guide.html).toContain(`<h2 id="${id}">`);
  });

  it("sizes images and opens outside links in a new tab", () => {
    expect(guide.html).toContain('src="images/guess_1_plot.webp"');
    expect(guide.html).toContain('width="1000" height="640"');
    expect(guide.html).toContain('target="_blank"');
    expect(guide.html).toContain("<em>always</em>");
  });

  it("doesn't mention things only the old site had", () => {
    const text = readFileSync(new URL("../how-to-play.md", import.meta.url), "utf8").toLowerCase();
    for (const word of ["sidebar", "dropdown", "few seconds", "five turns", "polygon"]) {
      expect(text).not.toContain(word);
    }
    expect(text).not.toMatch(/\bred\b/);
  });

  it("tells How to Play addresses from the game's", () => {
    expect(guideTarget("", guide.sections)).toBeNull();
    expect(guideTarget("#anything", guide.sections)).toBeNull();
    expect(guideTarget("#how-to-play", guide.sections)).toEqual({ id: null });
    expect(guideTarget("#strategies", guide.sections)).toEqual({ id: "strategies" });
  });
});
