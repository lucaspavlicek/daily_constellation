export async function fetchPuzzle() {
  const response = await fetch(`${import.meta.env.BASE_URL}api/puzzle`);
  if (!response.ok) {
    throw new Error(`Couldn't load daily puzzle (${response.status}).`);
  }

  const puzzle = await response.json();
  if (
    typeof puzzle?.date !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(puzzle.date) ||
    typeof puzzle?.seed !== "string" ||
    puzzle.seed.length === 0
  ) {
    throw new Error("Daily puzzle response is invalid.");
  }

  return puzzle;
}
