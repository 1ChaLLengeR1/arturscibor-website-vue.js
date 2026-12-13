<template>
  <component
    :is="href ? 'a' : 'button'"
    class="icon-button"
    :class="[`icon-button--${variant}`, `icon-button--${size}`]"
    :aria-label="label"
    :title="label"
    v-bind="href ? { href, target: '_blank', rel: 'noopener noreferrer' } : { type: 'button', disabled }"
  >
    <AppIcon :name="icon" :size="ICON_SIZES[size]" />
  </component>
</template>

<script setup lang="ts">
import AppIcon from "../app-icon/AppIcon.vue";
import type { IconName } from "../app-icon/icons";

/** Bok ikony w px dla mniejszych rozmiarów; `lg` zostawia rozmiar z makiety ikony. */
const ICON_SIZES = { sm: 16, md: 18, lg: undefined } as const;

/**
 * Przycisk z samą ikoną. `label` jest nazwą dla czytników ekranu i podpowiedzią.
 * round — okrągły (strona publiczna, 48 px); square — kwadratowy z ramką (akcje w panelu:
 * `sm` 36 px w tabeli, `md` 40 px w oknach). Z `href` jest linkiem otwieranym w nowej karcie.
 */
withDefaults(
  defineProps<{
    icon: IconName;
    label: string;
    variant?: "round" | "square";
    size?: "sm" | "md" | "lg";
    href?: string;
    disabled?: boolean;
  }>(),
  { variant: "round", size: "lg", disabled: false }
);
</script>

<style lang="scss" scoped>
.icon-button {
  display: grid;
  flex-shrink: 0;
  place-items: center;
  color: var(--color-text);
  cursor: pointer;
  transition: background-color 0.15s, border-color 0.15s, color 0.15s;

  &--sm {
    width: 2.25rem;
    height: 2.25rem;
  }

  &--md {
    width: 2.5rem;
    height: 2.5rem;
  }

  &--lg {
    width: 3rem;
    height: 3rem;
  }

  &--round {
    background: var(--color-raised);
    border: 1px solid var(--color-text-faint);
    border-radius: 999px;

    &:hover:not(:disabled) {
      color: var(--color-on-primary);
      background: var(--color-primary);
      border-color: var(--color-primary);
    }
  }

  &--square {
    background: var(--color-page);
    border: 1px solid var(--color-border);
    border-radius: 10px;

    &.icon-button--sm {
      border-radius: 8px;
    }

    &:hover:not(:disabled) {
      color: var(--color-accent-text);
      background: var(--color-primary-tint);
      border-color: transparent;
    }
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
