<template>
  <section class="not-found">
    <p class="not-found__code" aria-hidden="true">404</p>
    <h1 class="not-found__title">{{ t("notFound.title") }}</h1>
    <p class="not-found__text">{{ t("notFound.text") }}</p>
    <AppButton :to="{ name: 'pass' }" icon="arrow-right">{{ t("notFound.back") }}</AppButton>
  </section>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";
import AppButton from "@/components/ui/app-button/AppButton.vue";

const { t } = useI18n();
</script>

<style lang="scss" scoped>
.not-found {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
  gap: 1.25rem;
  min-height: calc(100vh - var(--header-height));
  padding: clamp(3rem, 6vw, 6rem) var(--page-gutter);
  color: var(--color-text);
  background: var(--color-page);
  font-family: var(--font-sans);
}

.not-found__code {
  color: var(--color-accent-text);
  font-size: clamp(4.5rem, 14vw, 10rem);
  font-weight: 700;
  line-height: 1;
}

.not-found__title {
  font-size: clamp(1.5rem, 3vw, 2.5rem);
  font-weight: 700;
}

.not-found__text {
  max-width: 36rem;
  margin-bottom: 0.75rem;
  color: var(--color-text-muted);
  font-size: 1.125rem;
  line-height: 1.6;
}
</style>
