<template>
  <div class="intro">
    <p class="intro__eyebrow">{{ t("signin.eyebrow") }}</p>
    <h1 class="intro__title">{{ t("signin.title") }}</h1>
    <p class="intro__lead">{{ t("signin.lead") }}</p>
    <ul class="intro__points">
      <li v-for="key in POINTS" :key="key" class="intro__point">
        <span class="intro__check" aria-hidden="true"></span>
        {{ t(`signin.points.${key}`) }}
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";

const POINTS = ["preview", "readOnly", "realData"] as const;

const { t } = useI18n();
</script>

<style lang="scss" scoped>
.intro {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 1.5rem;
}

.intro__eyebrow {
  color: var(--color-accent-text);
  font-size: 0.8125rem;
  font-weight: 500;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.intro__title {
  max-width: 11em;
  font-size: clamp(2.25rem, 1.2rem + 3.2vw, 4rem);
  font-weight: 700;
  line-height: 1.1;
  letter-spacing: -0.02em;
  text-wrap: balance;
}

.intro__lead {
  color: var(--color-text-muted);
  font-size: clamp(1.0625rem, 0.95rem + 0.4vw, 1.25rem);
  line-height: 1.6;
}

.intro__points {
  display: flex;
  flex-direction: column;
  gap: 0.875rem;
  padding-top: 0.5rem;
  list-style: none;
}

.intro__point {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-size: 1.0625rem;
}

// Ikona z Figmy jako maska — kształt z pliku, kolor z tokenu motywu.
.intro__check {
  flex-shrink: 0;
  width: 18px;
  height: 18px;
  background: var(--color-accent-text);
  mask: url("@/assets/icons/check.svg") 2.25px 3.75px / 13.5px 9.75px no-repeat;
}
</style>
