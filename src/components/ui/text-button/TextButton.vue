<template>
  <component :is="to ? 'router-link' : 'button'" class="text-action" v-bind="to ? { to } : { type: 'button' }">
    <AppIcon v-if="icon" :name="icon" />
    <slot />
  </component>
</template>

<script setup lang="ts">
import type { RouteLocationRaw } from "vue-router";
import AppIcon from "../app-icon/AppIcon.vue";
import type { IconName } from "../app-icon/icons";

/**
 * Akcja w formie tekstu w kolorze akcentu („Pokaż więcej", „Wróć do projektów").
 * Z `to` jest linkiem wewnętrznym, bez — przyciskiem. Rozmiar tekstu dziedziczy po rodzicu.
 */
defineProps<{
  to?: RouteLocationRaw;
  /** Ikona przed etykietą. */
  icon?: IconName;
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
