import type { WorkItemResponseData, WorkResponseData } from "@/api/work/types";

/** Firmy w kolejności ustawionej w panelu (`numeric`), bez numeru na końcu. */
export function sortCompanies(companies: WorkResponseData[]): WorkResponseData[] {
  return [...companies].sort(
    (a, b) => (a.numeric ?? Number.MAX_SAFE_INTEGER) - (b.numeric ?? Number.MAX_SAFE_INTEGER)
  );
}

/** Stanowiska od najnowszego. */
export function sortPositions(items: WorkItemResponseData[]): WorkItemResponseData[] {
  return [...items].sort((a, b) => (b.date_from ?? "").localeCompare(a.date_from ?? ""));
}
