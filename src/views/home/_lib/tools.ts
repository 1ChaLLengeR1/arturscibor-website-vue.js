import type { ToolCategory, ToolResponseData } from "@/api/tools/types";
import { SKILL_LEVEL_BANDS, getSkillLevelBand } from "@/utils/skillLevel";

/** Klucz karty: kategoria z backendu albo „other" dla narzędzi bez kategorii. */
export type ToolGroupKey = ToolCategory | "other";

export interface ToolGroup {
  key: ToolGroupKey;
  tools: ToolResponseData[];
}

/** Układ kart w kolumnach — jak w makiecie. */
const COLUMNS: ToolGroupKey[][] = [["backend", "database"], ["devops"], ["frontend", "other"]];

/** Najpierw najlepiej znane; przy remisie kolejność z panelu (`numeric`). */
function sortTools(tools: ToolResponseData[]): ToolResponseData[] {
  return [...tools].sort(
    (a, b) =>
      (b.progress ?? -1) - (a.progress ?? -1) ||
      (a.numeric ?? Number.MAX_SAFE_INTEGER) - (b.numeric ?? Number.MAX_SAFE_INTEGER)
  );
}

/** Kolumny z kartami kategorii; puste kategorie i puste kolumny są pomijane. */
export function toolColumns(tools: ToolResponseData[]): ToolGroup[][] {
  return COLUMNS.map((keys) =>
    keys
      .map((key) => ({
        key,
        tools: sortTools(tools.filter((tool) => (tool.category ?? "other") === key)),
      }))
      .filter((group) => group.tools.length > 0)
  ).filter((column) => column.length > 0);
}

/** Poziom 1–5 (liczba wypełnionych kropek) z postępu 0–100; `null` bez postępu. */
export function toolLevel(progress: number | null): number | null {
  const band = getSkillLevelBand(progress);
  return band ? SKILL_LEVEL_BANDS.indexOf(band) + 1 : null;
}

/** Poziomy występujące na liście, od najwyższego — do legendy. */
export function usedLevels(tools: ToolResponseData[]): number[] {
  const levels = new Set(
    tools.map((tool) => toolLevel(tool.progress)).filter((level) => level !== null)
  );
  return [...levels].sort((a, b) => b - a);
}
