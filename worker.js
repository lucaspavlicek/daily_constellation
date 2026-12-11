import { puzzleResponse } from "./server/puzzle.js";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/puzzle") {
      if (request.method !== "GET") {
        return new Response("Method not allowed", {
          status: 405,
          headers: { Allow: "GET" },
        });
      }
      return puzzleResponse(env);
    }

    return env.ASSETS.fetch(request);
  },
};
