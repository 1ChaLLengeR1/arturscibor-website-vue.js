import type { WorkItemResponseData, WorkResponseData } from "@/api/work/types";
import {
  formatDateRange,
  formatDuration,
  monthsBetween,
  type SupportedLocale,
} from "@/utils/workDuration";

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

export interface CompanySpan {
  dateFrom: string | null;
  /** `null` = trwa do dziś (któreś stanowisko nie ma daty końca). */
  dateTo: string | null;
}

/** Okres pracy w firmie: od najwcześniejszego początku do najpóźniejszego końca stanowiska. */
export function companySpan(items: WorkItemResponseData[]): CompanySpan {
  const starts = items.map((item) => item.date_from).filter((date): date is string => !!date);
  if (starts.length === 0) return { dateFrom: null, dateTo: null };

  const ongoing = items.some((item) => item.date_from && !item.date_to);
  const ends = items.map((item) => item.date_to).filter((date): date is string => !!date);
  return {
    dateFrom: starts.reduce((a, b) => (a < b ? a : b)),
    dateTo: ongoing || ends.length === 0 ? null : ends.reduce((a, b) => (a > b ? a : b)),
  };
}

/** Np. „2 lata" — liczone z całego okresu, więc nakładające się stanowiska nie dublują miesięcy. */
export function spanDuration(span: CompanySpan, locale: SupportedLocale): string {
  if (!span.dateFrom) return "";
  return formatDuration(monthsBetween(span.dateFrom, span.dateTo), locale);
}

/** Np. „wrz 2024 – sie 2026". */
export function spanRange(span: CompanySpan, locale: SupportedLocale, presentLabel: string): string {
  return formatDateRange(span.dateFrom, span.dateTo, locale, presentLabel);
}

/** Forma liczby mnogiej dla klucza tłumaczenia (`one` / `few` / `many` / `other`). */
export function pluralForm(count: number, locale: SupportedLocale): Intl.LDMLPluralRule {
  return new Intl.PluralRules(locale).select(count);
}
