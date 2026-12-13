<template>
  <div class="language" role="group" :aria-label="t('nav.language')">
    <template v-for="(code, index) in locales" :key="code">
      <span v-if="index > 0" class="language__divider" aria-hidden="true">/</span>
      <button
        type="button"
        class="language__option"
        :class="{ 'language__option--active': locale === code }"
        :aria-pressed="locale === code"
        :lang="code"
        @click="setLocale(code)"
      >
        {{ code.toUpperCase() }}
      </button>
    </template>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";
import { useLocaleSwitch } from "./use-locale-switch";

const { t } = useI18n();
const { locale, locales, setLocale } = useLocaleSwitch();
</script>

<style lang="scss" scoped>
.language {
  display: flex;
  align-items: center;
  gap: 0.625rem;
  font-family: var(--font-sans);
  font-size: 1rem;
  line-height: 1.2;
}

.language__divider {
  color: var(--color-text-faint);
}

.language__option {
  color: var(--color-text-muted);
  background: transparent;
  font: inherit;
  border-radius: 4px;
  cursor: pointer;
  transition: color 0.15s;

  &:hover {
    color: var(--color-text);
  }

  &:focus-visible {
    outline: 2px solid var(--color-primary);
    outline-offset: 4px;
  }

  &--active {
    color: var(--color-text);
    font-weight: 700;
  }
}
</style>
