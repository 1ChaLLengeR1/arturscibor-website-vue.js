<template>
  <component
    :is="as"
    class="chip"
    :class="[`chip--${variant}`, `chip--${size}`, { 'chip--uppercase': uppercase, 'chip--hoverable': hoverable }]"
    :type="as === 'button' ? 'button' : undefined"
  >
    <span v-if="dot" class="chip__dot" aria-hidden="true"></span>
    <AppIcon v-if="icon" :name="icon" />
    <slot />
  </component>
</template>

<script setup lang="ts">
import AppIcon from "../app-icon/AppIcon.vue";
import type { IconName } from "../app-icon/icons";

/**
 * Figma: „Chip". Pigułka z krótką etykietą — technologia, poziom, typ projektu.
 * Z `as="button"` jest klikalna (np. „+5 umiejętności").
 */
withDefaults(
  defineProps<{
    /**
     * surface — wypełnienie `surface` (na tle strony);
     * bg — wypełnienie `bg` (na karcie `raised`);
     * bordered — `bg` z ramką;
     * outline — sama ramka;
     * tint — akcent (poziom, wyróżnienia);
     * primary — pełne wypełnienie kolorem marki (najwyższy poziom);
     * muted — ramka i przygaszony tekst (status nieaktywny).
     */
    variant?: "surface" | "bg" | "bordered" | "outline" | "tint" | "primary" | "muted";
    size?: "sm" | "md";
    uppercase?: boolean;
    /** Ikona przed etykietą. */
    icon?: IconName;
    /** Kropka statusu przed etykietą. */
    dot?: boolean;
    /** Ramka w kolorze marki po najechaniu — dla list, po których wodzi się kursorem. */
    hoverable?: boolean;
    as?: "span" | "li" | "button";
  }>(),
  { variant: "surface", size: "sm", uppercase: false, dot: false, hoverable: false, as: "span" }
);
</script>

<style lang="scss" scoped>
.chip {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  color: var(--color-text);
  font-family: var(--font-sans);
  font-weight: 500;
  line-height: 1.2;
  white-space: nowrap;
  list-style: none;
  border: 1px solid transparent;
  border-radius: 999px;

  &--sm {
    padding: 0.375rem 0.75rem;
    font-size: 0.8125rem;
  }

  &--md {
    padding: 0.5rem 0.875rem;
    font-size: 0.875rem;
  }

  &--uppercase {
    text-transform: uppercase;
  }

  &--surface {
    background: var(--color-surface);
  }

  &--bg {
    background: var(--color-bg);
  }

  &--bordered {
    background: var(--color-bg);
    border-color: var(--color-border);
  }

  &--outline {
    background: transparent;
    border-color: var(--color-text-faint);
  }

  &--tint {
    color: var(--color-accent-text);
    background: var(--color-primary-tint);
  }

  &--primary {
    color: var(--color-on-primary);
    background: var(--color-primary);
  }

  &--muted {
    color: var(--color-text-muted);
    background: transparent;
    border-color: var(--color-border);
  }
}

.chip--hoverable {
  transition: border-color 0.2s, transform 0.2s;

  &:hover {
    border-color: var(--color-primary);
    transform: translateY(-1px);
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;

    &:hover {
      transform: none;
    }
  }
}

.chip__dot {
  flex-shrink: 0;
  width: 8px;
  height: 8px;
  background: var(--color-primary);
  border-radius: 50%;
}

.chip--muted .chip__dot {
  background: var(--color-text-faint);
}

button.chip {
  cursor: pointer;
  transition: border-color 0.15s;

  &:hover {
    border-color: var(--color-text-muted);
  }

  &:focus-visible {
    outline: 2px solid var(--color-primary);
    outline-offset: 2px;
  }
}
</style>
