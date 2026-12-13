<template>
  <button type="button" class="icon-button" :aria-label="label" :disabled="disabled">
    <AppIcon :name="icon" />
  </button>
</template>

<script setup lang="ts">
import AppIcon from "../app-icon/AppIcon.vue";
import type { IconName } from "../app-icon/icons";

/** Okrągły przycisk z samą ikoną (48 px). `label` jest nazwą dla czytników ekranu. */
withDefaults(defineProps<{ icon: IconName; label: string; disabled?: boolean }>(), {
  disabled: false,
});
</script>

<style lang="scss" scoped>
.icon-button {
  display: grid;
  flex-shrink: 0;
  place-items: center;
  width: 3rem;
  height: 3rem;
  color: var(--color-text);
  background: var(--color-raised);
  border: 1px solid var(--color-text-faint);
  border-radius: 999px;
  cursor: pointer;
  transition: background-color 0.15s, border-color 0.15s, color 0.15s;

  &:hover:not(:disabled) {
    color: var(--color-on-primary);
    background: var(--color-primary);
    border-color: var(--color-primary);
  }

  &:focus-visible {
    outline: 2px solid var(--color-primary);
    outline-offset: 3px;
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }
}
</style>
