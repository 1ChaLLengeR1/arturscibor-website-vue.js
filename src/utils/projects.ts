import type { ProjectResponseData } from "@/api/projects/types";

/** Projekty w kolejności ustawionej w panelu (`numeric`), bez numeru na końcu. */
export function sortProjects(projects: ProjectResponseData[]): ProjectResponseData[] {
  return [...projects].sort(
    (a, b) => (a.numeric ?? Number.MAX_SAFE_INTEGER) - (b.numeric ?? Number.MAX_SAFE_INTEGER)
  );
}

/** "2026-01-15" → "01.2026". */
function monthYear(date: string): string {
  const [year, month] = date.split("-");
  return `${month}.${year}`;
}

/**
 * Okres projektu, np. „01.2026 – 03.2026". Bez daty końca projekt trwa
 * („05.2026 – obecnie"); bez daty początku zostaje sama data końca albo nic.
 */
export function projectPeriod(project: ProjectResponseData, presentLabel: string): string {
  const { started_at: startedAt, completed_at: completedAt } = project;
  if (!startedAt) return completedAt ? monthYear(completedAt) : "";
  return `${monthYear(startedAt)} – ${completedAt ? monthYear(completedAt) : presentLabel}`;
}

/**
 * Czas trwania projektu w pełnych miesiącach (min. 1): sty → mar to 2 miesiące.
 * Bez daty końca liczy do dziś.
 */
export function projectMonths(startedAt: string, completedAt: string | null): number {
  const [fromYear, fromMonth] = startedAt.split("-").map(Number);
  const now = new Date();
  const [toYear, toMonth] = completedAt
    ? completedAt.split("-").map(Number)
    : [now.getFullYear(), now.getMonth() + 1];
  return Math.max(1, (toYear - fromYear) * 12 + (toMonth - fromMonth));
}
