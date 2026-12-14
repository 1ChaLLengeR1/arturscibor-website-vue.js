import type { ToolCategory, ToolResponseData } from "@/api/tools/types";
import { getSkillLevelBand, SKILL_LEVEL_BANDS, type SkillLevelKey } from "@/utils/skillLevel";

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

/** Poziomy występujące na liście, od najwyższego — do legendy z kryteriami. */
export function usedLevels(tools: ToolResponseData[]): SkillLevelKey[] {
  const used = new Set(tools.map((tool) => getSkillLevelBand(tool.progress)?.key));
  return SKILL_LEVEL_BANDS.map((band) => band.key)
    .filter((key) => used.has(key))
    .reverse();
}
