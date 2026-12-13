/** Ile punktów listy widać w zwiniętym opisie. */
const COLLAPSED_LIST_ITEMS = 2;
/** Ile bloków (akapit, lista…) najwyżej zostaje w zwiniętym opisie. */
const COLLAPSED_BLOCKS = 2;

export interface CollapsedHtml {
  html: string;
  /** Czy cokolwiek zostało ucięte — jeśli nie, przełącznik „Pokaż więcej" jest zbędny. */
  truncated: boolean;
}

/**
 * Skraca wyrenderowany opis do zajawki: początkowe bloki aż do pierwszej listy,
 * a z listy tylko pierwsze punkty. Działa na gotowym HTML-u, więc nie rozcina
 * znaczników w połowie.
 */
export function collapseHtml(html: string): CollapsedHtml {
  if (!html) return { html: "", truncated: false };

  const source = new DOMParser().parseFromString(html, "text/html").body;
  const blocks = Array.from(source.children);
  const kept: string[] = [];
  let truncated = false;

  for (const block of blocks) {
    if (kept.length >= COLLAPSED_BLOCKS) break;

    if (block.tagName === "UL" || block.tagName === "OL") {
      const items = Array.from(block.children);
      if (items.length > COLLAPSED_LIST_ITEMS) {
        items.slice(COLLAPSED_LIST_ITEMS).forEach((item) => item.remove());
        truncated = true;
      }
      kept.push(block.outerHTML);
      break;
    }
    kept.push(block.outerHTML);
  }

  if (kept.length < blocks.length) truncated = true;
  return { html: kept.join(""), truncated };
}
