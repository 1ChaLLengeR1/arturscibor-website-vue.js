<template>
  <component
    :is="to ? 'router-link' : href ? 'a' : 'button'"
    class="button"
    :class="[`button--${variant}`, `button--${size}`, { 'button--block': block }]"
    v-bind="
      to
        ? { to }
        : href
          ? { href, target: '_blank', rel: 'noopener noreferrer' }
          : { type, disabled }
    "
  >
    <AppIcon v-if="icon && iconStart" :name="icon" />
    <slot />
    <AppIcon v-if="icon && !iconStart" :name="icon" />
  </component>
</template>

<script setup lang="ts">
import type { RouteLocationRaw } from "vue-router";
import AppIcon from "../app-icon/AppIcon.vue";
import type { IconName } from "../app-icon/icons";

/**
 * Figma: „Button / Primary" i „Button / Secondary".
 * Z `to` renderuje się jako link wewnętrzny, z `href` — jako link zewnętrzny w nowej karcie.
 */
withDefaults(
  defineProps<{
    variant?: "primary" | "secondary";
    /** sm — przyciski panelu (mniejsze odstępy, promień 10 px). */
    size?: "md" | "sm";
    /** Ikona po prawej stronie etykiety (z `iconStart` — po lewej). */
    icon?: IconName;
    iconStart?: boolean;
    to?: RouteLocationRaw;
    /** Adres zewnętrzny (otwierany w nowej karcie). */
    href?: string;
    /** Rozciąga przycisk na całą szerokość rodzica. */
    block?: boolean;
    type?: "button" | "submit";
    disabled?: boolean;
  }>(),
  { variant: "primary", size: "md", type: "button", disabled: false, block: false, iconStart: false }
);
</script>

<style lang="scss" scoped>
.button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  padding: 1.125rem 1.75rem;
  font-family: var(--font-sans);
  font-size: 1.0625rem;
  font-weight: 500;
  line-height: 1.2;
  white-space: nowrap;
  border: 1.5px solid transparent;
  border-radius: 12px;
  cursor: pointer;
  transition: filter 0.15s, background-color 0.15s, border-color 0.15s, opacity 0.15s;

  &:focus-visible {
    outline: 2px solid var(--color-primary);
    outline-offset: 2px;
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }

  &--sm {
    gap: 0.625rem;
    padding: 0.75rem 1.125rem;
    font-size: 0.9375rem;
    border-radius: 10px;
  }

  &--block {
    display: flex;
    width: 100%;
  }

  &--primary {
    color: var(--color-on-primary);
    background: var(--color-primary);

    &:hover:not(:disabled) {
      filter: brightness(1.08);
    }
  }

  &--secondary {
    color: var(--color-text);
    background: transparent;
    border-color: var(--color-text-faint);

    &:hover:not(:disabled) {
      border-color: var(--color-text-muted);
      background: color-mix(in srgb, var(--color-text) 6%, transparent);
    }
  }
}
</style>
