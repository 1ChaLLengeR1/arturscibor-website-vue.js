<template>
  <AppChip v-if="band" :variant="VARIANTS[band.key]">{{ t(band.labelKey) }}</AppChip>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import AppChip from "@/components/ui/app-chip/AppChip.vue";
import { getSkillLevelBand, SKILL_LEVEL_BANDS, type SkillLevelKey } from "@/utils/skillLevel";

/** Im wyższy poziom, tym mocniejsza pigułka — poziom widać bez czytania etykiety. */
const VARIANTS: Record<SkillLevelKey, "muted" | "outline" | "tint" | "primary"> = {
  junior: "muted",
  mid: "outline",
  senior: "tint",
  expert: "primary",
};

/**
 * Pigułka poziomu narzędzia (Junior / Mid / Senior / Expert): z postępu 0–100 albo wprost
 * z `level` (legenda). Bez żadnego z nich nic nie renderuje.
 */
const props = defineProps<{ progress?: number | null; level?: SkillLevelKey }>();

const { t } = useI18n();

const band = computed(() =>
  props.level
    ? SKILL_LEVEL_BANDS.find((item) => item.key === props.level) ?? null
    : getSkillLevelBand(props.progress)
);
</script>
