import type { WorkItemResponseData, WorkResponseData } from "@/api/work/types";
import {
  formatDateRange,
  formatDuration,
  monthsBetween,
  type SupportedLocale,
} from "@/utils/workDuration";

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

/** Numer miesiąca na osi czasu (rok × 12 + miesiąc) z daty „RRRR-MM-DD". */
function monthIndex(date: string): number {
  const [year, month] = date.split("-").map(Number);
  return year * 12 + (month - 1);
}

/**
 * Łączny staż w miesiącach ze wszystkich stanowisk, liczony do dziś dla trwających.
 * Każdy miesiąc kalendarzowy liczy się raz — przerwy między firmami nie wchodzą do sumy,
 * a nakładające się stanowiska (także w różnych firmach) nie dublują miesięcy.
 */
export function totalExperienceMonths(companies: WorkResponseData[], today: Date = new Date()): number {
  const current = today.getFullYear() * 12 + today.getMonth();
  const months = new Set<number>();
  for (const company of companies) {
    for (const item of company.items) {
      if (!item.date_from) continue;
      const end = item.date_to ? monthIndex(item.date_to) : current;
      for (let month = monthIndex(item.date_from); month <= end; month++) months.add(month);
    }
  }
  return months.size;
}
