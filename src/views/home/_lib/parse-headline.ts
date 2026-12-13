export interface HeadlineSegment {
  text: string;
  /** Fragment zapisany w API jako `**tekst**` — wyróżniony kolorem akcentu. */
  accent: boolean;
}

/**
 * Nagłówek hero z API: linie rozdzielone znakiem nowej linii, a `**tekst**`
 * oznacza fragment w kolorze akcentu. Zwraca linie podzielone na segmenty,
 * żeby szablon nie potrzebował `v-html`.
 */
export function parseHeadline(headline: string | null | undefined): HeadlineSegment[][] {
  if (!headline) return [];

  return headline
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line !== "")
    .map((line) =>
      line
        .split(/(\*\*[^*]+\*\*)/)
        .filter((part) => part !== "")
        .map((part) =>
          part.startsWith("**") && part.endsWith("**")
            ? { text: part.slice(2, -2), accent: true }
            : { text: part, accent: false }
        )
    );
}
