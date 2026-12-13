<template>
  <div class="segmented" role="group" :aria-label="label">
    <button
      v-for="option in options"
      :key="option.value"
      type="button"
      class="segmented__option"
      :class="{ 'segmented__option--active': option.value === modelValue }"
      :aria-pressed="option.value === modelValue"
      :disabled="disabled"
      @click="emit('update:modelValue', option.value)"
    >
      {{ option.label }}
      <span v-if="option.count !== undefined" class="segmented__count">{{ option.count }}</span>
    </button>
  </div>
</template>

<script setup lang="ts">
import type { SegmentOption } from "./types";

/**
 * Figma: „Język treści", „Filtr kategorii", „Filtr is_read". Przełącznik jednej z kilku
 * opcji w kształcie pigułki. `label` nazywa grupę dla czytników ekranu.
 */
withDefaults(
  defineProps<{
    modelValue: string;
    options: SegmentOption[];
    label: string;
    disabled?: boolean;
  }>(),
  { disabled: false }
);

const emit = defineEmits<{ (e: "update:modelValue", value: string): void }>();
</script>

<style lang="scss" scoped>
.segmented {
  display: flex;
  align-self: flex-start;
  gap: 0.25rem;
  max-width: 100%;
  padding: 0.25rem;
  overflow-x: auto;
  background: var(--color-section-alt);
  border-radius: 999px;
}

.segmented__option {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 0.9375rem;
  color: var(--color-text-muted);
  background: transparent;
  font: inherit;
  font-size: 0.875rem;
  font-weight: 500;
  line-height: 1.2;
  white-space: nowrap;
  border-radius: 999px;
  cursor: pointer;
  transition: background-color 0.15s, color 0.15s;

  &:hover:not(:disabled) {
    color: var(--color-text);
  }

  &:focus-visible {
    outline: 2px solid var(--color-primary);
    outline-offset: 1px;
  }

  &:disabled {
    cursor: not-allowed;
  }

  &--active {
    color: var(--color-text);
    background: var(--color-page);
  }
}

.segmented__count {
  color: var(--color-text-muted);
  font-weight: 400;
}
</style>
