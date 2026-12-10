export const GUIDE_TAB_ID = "how-to-play";

// The section a URL hash points to, the top of the page for the tab itself, or
// null when the hash belongs to the game.
export function guideTarget(hash, sections) {
  const id = hash.replace(/^#/, "");
  if (id === GUIDE_TAB_ID) return { id: null };
  return sections.some((section) => section.id === id) ? { id } : null;
}
