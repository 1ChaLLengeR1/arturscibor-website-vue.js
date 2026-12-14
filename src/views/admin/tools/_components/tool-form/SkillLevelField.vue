<template>
  <div class="level">
    <span class="level__label">{{ label }}</span>
    <SegmentedControl
      :label="label"
      :options="options"
      :model-value="band?.key ?? ''"
      :disabled="disabled"
      @update:model-value="select"
    />
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import SegmentedControl from "@/components/ui/segmented-control/SegmentedControl.vue";
import { getSkillLevelBand, SKILL_LEVEL_BANDS } from "@/utils/skillLevel";

/**
 * Wybór poziomu narzędzia: Junior / Mid / Senior / Expert. Backend trzyma postęp 0–100,
 * więc wybrany poziom zapisuje się jako wartość ze środka jego przedziału.
 */
const props = withDefaults(defineProps<{ label: string; modelValue: number; disabled?: boolean }>(), {
  disabled: false,
});

const emit = defineEmits<{ (e: "update:modelValue", value: number): void }>();

const { t } = useI18n();

const band = computed(() => getSkillLevelBand(props.modelValue));

const options = computed(() =>
  SKILL_LEVEL_BANDS.map((item) => ({ value: item.key, label: t(item.labelKey) }))
);

/** Ponowny wybór bieżącego poziomu nie rusza zapisanej wartości. */
function select(key: string): void {
  const next = SKILL_LEVEL_BANDS.find((item) => item.key === key);
  if (next && next !== band.value) emit("update:modelValue", next.value);
}
</script>

<style lang="scss" scoped>
.level {
  display: flex;
  flex-direction: column;
  gap: 0.625rem;
}

.level__label {
  font-size: 0.875rem;
  font-weight: 500;
}
</style>
