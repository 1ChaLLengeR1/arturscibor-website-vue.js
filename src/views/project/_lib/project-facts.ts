import type { ProjectResponseData } from "@/api/projects/types";
import { pluralForm } from "@/utils/plural";
import { projectMonths } from "@/utils/projects";
import { formatDuration, formatMonthYear, type SupportedLocale } from "@/utils/workDuration";

export interface ProjectFacts {
  /** Np. „sty 2026". */
  start: string;
  /** Np. „mar 2026" albo „obecnie". */
  end: string;
  /** Np. „2 miesiące". */
  duration: string;
  /** Np. „2 mies." — wąskie ekrany. */
  durationShort: string;
}

type Translate = (key: string, values: Record<string, unknown>) => string;

/** Fakty o czasie projektu. `null`, gdy projekt nie ma daty początku. */
export function projectFacts(
  project: ProjectResponseData,
  locale: SupportedLocale,
  presentLabel: string,
  t: Translate
): ProjectFacts | null {
  if (!project.started_at) return null;

  const total = projectMonths(project.started_at, project.completed_at);
  const years = Math.floor(total / 12);
  const months = total % 12;
  const parts: string[] = [];
  if (years > 0) {
    parts.push(t(`project.duration.years.${pluralForm(years, locale)}`, { count: years }));
  }
  if (months > 0) {
    parts.push(t(`project.duration.months.${pluralForm(months, locale)}`, { count: months }));
  }

  return {
    start: formatMonthYear(project.started_at, locale),
    end: project.completed_at ? formatMonthYear(project.completed_at, locale) : presentLabel,
    duration: parts.join(" "),
    durationShort: formatDuration(total, locale),
  };
}
