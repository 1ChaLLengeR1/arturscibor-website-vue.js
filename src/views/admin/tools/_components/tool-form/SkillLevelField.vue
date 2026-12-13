<template>
  <div class="level">
    <div class="level__head">
      <label class="level__label" :for="id">{{ label }}</label>
      <p class="level__current">
        <strong>{{ modelValue }}</strong>
        <span v-if="band">· {{ t(band.labelKey) }}</span>
      </p>
    </div>

    <div class="level__scale">
      <input
        :id="id"
        class="level__range"
        type="range"
        min="0"
        :max="SLIDER_MAX"
        step="1"
        :value="sliderValue"
        :disabled="disabled"
        :aria-valuemin="0"
        :aria-valuemax="100"
        :aria-valuenow="modelValue"
        :aria-valuetext="band ? `${modelValue} · ${t(band.labelKey)}` : String(modelValue)"
        @input="onSlide"
        @keydown="onKeydown"
      />
      <ul class="level__bands" aria-hidden="true">
        <li
          v-for="item in SKILL_LEVEL_BANDS"
          :key="item.min"
          class="level__band"
          :class="{ 'level__band--on': modelValue >= item.min, 'level__band--current': item === band }"
        >
          <span class="level__bar"></span>
          <span class="level__range-label">{{ item.min }}–{{ item.max }}</span>
        </li>
      </ul>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import { getSkillLevelBand, SKILL_LEVEL_BANDS } from "@/utils/skillLevel";

/** Każdy przedział zajmuje na suwaku tyle samo miejsca, choć obejmuje różną liczbę punktów. */
const BAND_WIDTH = 100;
const SLIDER_MAX = SKILL_LEVEL_BANDS.length * BAND_WIDTH;

/**
 * Figma: „Pole / Poziom umiejętności". Skala pięciu przedziałów ustawiana jak suwak:
 * kliknięcie lub przeciągnięcie po skali, strzałki zmieniają poziom o 1, PageUp/PageDown o 10.
 */
const props = withDefaults(
  defineProps<{ id: string; label: string; modelValue: number; disabled?: boolean }>(),
  { disabled: false }
);

const emit = defineEmits<{ (e: "update:modelValue", value: number): void }>();

const { t } = useI18n();

const band = computed(() => getSkillLevelBand(props.modelValue));

/** Położenie na suwaku odpowiadające poziomowi (przedziały mają równą szerokość). */
const sliderValue = computed(() => {
  const current = band.value ?? SKILL_LEVEL_BANDS[0];
  const index = SKILL_LEVEL_BANDS.indexOf(current);
  // +1: przedział kończy się tam, gdzie zaczyna następny (np. 0–24 to 25 punktów).
  const share = (props.modelValue - current.min) / (current.max - current.min + 1);
  return Math.round((index + share) * BAND_WIDTH);
});

function set(value: number): void {
  const clamped = Math.min(100, Math.max(0, Math.round(value)));
  if (clamped !== props.modelValue) emit("update:modelValue", clamped);
}

function onSlide(event: Event): void {
  const position = Number((event.target as HTMLInputElement).value);
  const index = Math.min(SKILL_LEVEL_BANDS.length - 1, Math.floor(position / BAND_WIDTH));
  const item = SKILL_LEVEL_BANDS[index];
  const share = (position - index * BAND_WIDTH) / BAND_WIDTH;
  set(Math.min(item.max, item.min + Math.floor(share * (item.max - item.min + 1))));
}

/** Krok klawiatury liczony w punktach poziomu, nie w położeniu suwaka. */
const KEY_STEPS: Record<string, number> = {
  ArrowRight: 1,
  ArrowUp: 1,
  ArrowLeft: -1,
  ArrowDown: -1,
  PageUp: 10,
  PageDown: -10,
};

function onKeydown(event: KeyboardEvent): void {
  if (event.key === "Home") set(0);
  else if (event.key === "End") set(100);
  else if (event.key in KEY_STEPS) set(props.modelValue + KEY_STEPS[event.key]);
  else return;
  event.preventDefault();
}
</script>

<style lang="scss" scoped>
.level {
  display: flex;
  flex-direction: column;
  gap: 0.625rem;
}

.level__head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.25rem 1rem;
}

.level__label {
  font-size: 0.875rem;
  font-weight: 500;
}

.level__current {
  display: flex;
  align-items: center;
  gap: 0.5rem;

  strong {
    font-size: 1rem;
    font-weight: 700;
  }

  span {
    color: var(--color-accent-text);
    font-size: 0.875rem;
    font-weight: 500;
  }
}

.level__scale {
  position: relative;
}

// Suwak leży niewidoczny na całej skali — obsługuje mysz, dotyk i klawiaturę,
// a wygląd rysują przedziały pod nim.
.level__range {
  position: absolute;
  inset: -0.5rem 0;
  width: 100%;
  height: calc(100% + 1rem);
  margin: 0;
  cursor: pointer;
  opacity: 0;

  &:disabled {
    cursor: not-allowed;
  }

  &:focus-visible + .level__bands {
    outline: 2px solid var(--color-primary);
    outline-offset: 6px;
    border-radius: 4px;
  }
}

.level__bands {
  display: flex;
  gap: 0.375rem;
  list-style: none;
}

.level__band {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 0.375rem;
  min-width: 0;
  color: var(--color-text-muted);
  font-size: 0.75rem;

  &--current {
    color: var(--color-text);
  }
}

.level__bar {
  height: 8px;
  background: var(--color-surface);
  border-radius: 999px;
  transition: background-color 0.15s;

  .level__band--on & {
    background: var(--color-primary);
  }
}

.level__range-label {
  white-space: nowrap;
}
</style>
