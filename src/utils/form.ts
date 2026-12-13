/** Kolejność wyświetlania z pola liczbowego: liczba całkowita ≥ 0 albo `null` (puste / błędne). */
export function parseOrder(value: string): number | null {
  const trimmed = value.trim();
  if (!/^\d+$/.test(trimmed)) return null;
  return Number(trimmed);
}

/** Następna wolna kolejność — nowa pozycja trafia domyślnie na koniec listy. */
export function nextOrder(items: { numeric: number | null }[]): string {
  return String(Math.max(0, ...items.map((item) => item.numeric ?? 0)) + 1);
}
