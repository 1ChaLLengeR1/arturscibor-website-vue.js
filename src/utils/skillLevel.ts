export type SkillLevelKey = "junior" | "mid" | "senior" | "expert";

export interface SkillLevelBand {
  key: SkillLevelKey;
  min: number;
  max: number;
  /** Postęp zapisywany, gdy poziom wybrano w panelu — środek przedziału. */
  value: number;
  labelKey: string;
}

/**
 * Skala poziomu liczona po stronie frontendu: backend trzyma postęp 0–100,
 * a cztery równe przedziały zamieniają go na poziom znany z ogłoszeń o pracę.
 */
export const SKILL_LEVEL_BANDS: SkillLevelBand[] = [
  { key: "junior", min: 0, max: 24, value: 12, labelKey: "tools.skillLevel.junior" },
  { key: "mid", min: 25, max: 49, value: 37, labelKey: "tools.skillLevel.mid" },
  { key: "senior", min: 50, max: 74, value: 62, labelKey: "tools.skillLevel.senior" },
  { key: "expert", min: 75, max: 100, value: 87, labelKey: "tools.skillLevel.expert" },
];

/** Przedział dla postępu 0–100; `null` bez postępu. Wartości spoza skali trafiają do skrajnych przedziałów. */
export function getSkillLevelBand(progress: number | null | undefined): SkillLevelBand | null {
  if (progress === null || progress === undefined || Number.isNaN(progress)) return null;
  if (progress < SKILL_LEVEL_BANDS[0].min) return SKILL_LEVEL_BANDS[0];
  return (
    SKILL_LEVEL_BANDS.find((band) => progress >= band.min && progress <= band.max) ??
    SKILL_LEVEL_BANDS[SKILL_LEVEL_BANDS.length - 1]
  );
}
