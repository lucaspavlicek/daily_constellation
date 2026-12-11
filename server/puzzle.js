export async function puzzleResponse(env) {
  if (!env?.SECRET_KEY) {
    return Response.json({ error: "Server is missing SECRET_KEY." }, { status: 500 });
  }

  const now = Date.now();
  const date = new Date(now).toISOString().slice(0, 10);

  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw", enc.encode(env.SECRET_KEY),
    { name: "HMAC", hash: "SHA-256" }, false, ["sign"]
  );
  const signature = await crypto.subtle.sign("HMAC", key, enc.encode(date));
  const seed = [...new Uint8Array(signature)]
    .map(b => b.toString(16).padStart(2, "0")).join("");

  const n = new Date(now);
  const midnight = Date.UTC(n.getUTCFullYear(), n.getUTCMonth(), n.getUTCDate() + 1);
  const maxAge = Math.ceil((midnight - now) / 1000);

  return Response.json({ date, seed }, {
    headers: { "Cache-Control": `public, max-age=${maxAge}` },
  });
}
