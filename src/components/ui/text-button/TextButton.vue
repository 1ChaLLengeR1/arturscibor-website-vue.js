<template>
  <component
    :is="to ? 'router-link' : href ? 'a' : 'button'"
    class="text-action"
    :class="{ 'text-action--plain': plain }"
    v-bind="
      to
        ? { to }
        : href
          ? { href, target: '_blank', rel: 'noopener noreferrer' }
          : { type: 'button' }
    "
  >
    <AppIcon v-if="icon && !iconEnd" :name="icon" />
    <slot />
    <AppIcon v-if="icon && iconEnd" :name="icon" />
  </component>
</template>

<script setup lang="ts">
import type { RouteLocationRaw } from "vue-router";
import AppIcon from "../app-icon/AppIcon.vue";
import type { IconName } from "../app-icon/icons";

/**
 * Akcja w formie tekstu w kolorze akcentu („Pokaż więcej", „Wróć do projektów").
 * Z `to` jest linkiem wewnętrznym, z `href` — zewnętrznym (nowa karta), bez obu — przyciskiem.
 * Rozmiar tekstu dziedziczy po rodzicu.
 */
defineProps<{
  to?: RouteLocationRaw;
  /** Adres zewnętrzny (otwierany w nowej karcie). */
  href?: string;
  /** Ikona przed etykietą (z `iconEnd` — za nią). */
  icon?: IconName;
  iconEnd?: boolean;
  /** Kolor zwykłego tekstu zamiast akcentu (np. „Do góry" w stopce). */
  plain?: boolean;
}>();
</script>

<style lang="scss" scoped>
// Klasa nie nazywa się `text-button`, bo taką globalną klasę typografii ma jeszcze Vuetify.
.text-action {
  display: inline-flex;
  align-items: center;
  gap: 0.625rem;
  color: var(--color-accent-text);
  background: transparent;
  font: inherit;
  font-weight: 500;
  border-radius: 4px;
  cursor: pointer;

  &--plain {
    color: var(--color-text);
  }

  &:hover {
    text-decoration: underline;
    text-underline-offset: 0.2em;
  }

  &:focus-visible {
    outline: 2px solid var(--color-primary);
    outline-offset: 4px;
  }
}
</style>
