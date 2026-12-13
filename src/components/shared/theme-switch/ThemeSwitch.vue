<template>
  <div class="theme" role="group" :aria-label="t('nav.theme')">
    <button
      v-for="option in OPTIONS"
      :key="option.value"
      type="button"
      class="theme__option"
      :class="{ 'theme__option--active': themePreference === option.value }"
      :aria-pressed="themePreference === option.value"
      :aria-label="t(option.labelKey)"
      :title="t(option.labelKey)"
      @click="setThemePreference(option.value)"
    >
      <span class="theme__icon" :class="`theme__icon--${option.value}`" aria-hidden="true"></span>
    </button>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";
import { setThemePreference, themePreference, type ThemePreference } from "@/utils/theme";

const OPTIONS: { value: ThemePreference; labelKey: string }[] = [
  { value: "light", labelKey: "nav.themeLight" },
  { value: "dark", labelKey: "nav.themeDark" },
  { value: "auto", labelKey: "nav.themeAuto" },
];

const { t } = useI18n();
</script>

<style lang="scss" scoped>
.theme {
  display: flex;
  gap: 0.25rem;
  padding: 0.25rem;
  background: var(--color-bg);
  border-radius: 999px;
}

.theme__option {
  display: grid;
  place-items: center;
  width: 2.25rem;
  height: 2.25rem;
  color: var(--color-text-muted);
  background: transparent;
  border-radius: 999px;
  cursor: pointer;
  transition: color 0.15s, background-color 0.15s;

  &:hover {
    color: var(--color-text);
  }

  &:focus-visible {
    outline: 2px solid var(--color-primary);
    outline-offset: 2px;
  }

  &--active,
  &--active:hover {
    color: var(--color-accent-text);
    background: var(--color-raised);
    box-shadow: 0 1px 3px 0 #1f242e1f;
  }
}

// Ikony z Figmy jako maski — kształt z pliku, kolor z przycisku.
.theme__icon {
  width: 18px;
  height: 18px;
  background: currentColor;
  mask: center / 18px 18px no-repeat;

  &--light {
    mask-image: url("@/assets/icons/theme-light.svg");
  }

  &--dark {
    mask-image: url("@/assets/icons/theme-dark.svg");
  }

  &--auto {
    mask-image: url("@/assets/icons/theme-auto.svg");
  }
}
</style>
