import { createHmac } from "node:crypto";
import { afterEach, describe, expect, it, vi } from "vitest";
import { puzzleResponse } from "../server/puzzle.js";
import { fetchPuzzle } from "../src/puzzle.js";
import worker from "../worker.js";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("fetchPuzzle", () => {
  it("gets the daily puzzle from the same-origin API", async () => {
    const puzzle = { date: "2026-12-10", seed: "a".repeat(64) };
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
      ok: true,
      json: async () => puzzle,
    }));

    await expect(fetchPuzzle()).resolves.toEqual(puzzle);
    expect(fetch).toHaveBeenCalledWith(`${import.meta.env.BASE_URL}api/puzzle`);
  });

  it("reports an unsuccessful API response", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, status: 500 }));

    await expect(fetchPuzzle()).rejects.toThrow("Couldn't load daily puzzle (500).");
  });

  it("rejects an invalid API response", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ date: "today", seed: "" }),
    }));

    await expect(fetchPuzzle()).rejects.toThrow("Daily puzzle response is invalid.");
  });
});

describe("puzzleResponse", () => {
  it("returns a date-specific HMAC seed", async () => {
    const secret = "test-secret";
    const response = await puzzleResponse({ SECRET_KEY: secret });
    const puzzle = await response.json();
    const expectedSeed = createHmac("sha256", secret).update(puzzle.date).digest("hex");

    expect(response.status).toBe(200);
    expect(puzzle.seed).toBe(expectedSeed);
    expect(response.headers.get("Cache-Control")).toMatch(/^public, max-age=\d+$/);
  });

  it("returns an explicit error when the secret is not configured", async () => {
    const response = await puzzleResponse({});

    expect(response.status).toBe(500);
    await expect(response.json()).resolves.toEqual({ error: "Server is missing SECRET_KEY." });
  });
});

describe("Worker routing", () => {
  it("serves the puzzle API and sends other requests to static assets", async () => {
    const assetResponse = new Response("site");
    const assets = { fetch: vi.fn().mockResolvedValue(assetResponse) };
    const env = { SECRET_KEY: "test-secret", ASSETS: assets };

    const apiResponse = await worker.fetch(
      new Request("https://example.com/api/puzzle"),
      env,
    );
    const assetResult = await worker.fetch(new Request("https://example.com/"), env);

    expect(apiResponse.status).toBe(200);
    await expect(apiResponse.json()).resolves.toMatchObject({
      date: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/),
      seed: expect.stringMatching(/^[a-f0-9]{64}$/),
    });
    expect(assetResult).toBe(assetResponse);
    expect(assets.fetch).toHaveBeenCalledOnce();
  });

  it("rejects non-GET requests to the puzzle API", async () => {
    const response = await worker.fetch(
      new Request("https://example.com/api/puzzle", { method: "POST" }),
      { SECRET_KEY: "test-secret", ASSETS: { fetch: vi.fn() } },
    );

    expect(response.status).toBe(405);
    expect(response.headers.get("Allow")).toBe("GET");
  });
});
