// A fake local seed until the seed function exists (step 6 in PLAN.md). The real
// one returns the same { date, seed } shape from the server. ?seed=anything picks
// a different puzzle for testing.
export async function fetchPuzzle() {
  const date = new Date().toISOString().slice(0, 10);
  const seed = new URLSearchParams(location.search).get("seed") ?? `local-${date}`;
  return { date, seed };
}
