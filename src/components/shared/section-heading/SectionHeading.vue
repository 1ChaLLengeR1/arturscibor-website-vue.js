<template>
  <header class="heading" :class="{ 'heading--compact': compact }">
    <p class="heading__eyebrow">{{ eyebrow }}</p>
    <h2 class="heading__title">{{ title }}</h2>
    <p v-if="lead" class="heading__lead">{{ lead }}</p>
  </header>
</template>

<script setup lang="ts">
/** Nagłówek sekcji: nadtytuł, tytuł i opcjonalne zdanie wprowadzające. */
defineProps<{
  eyebrow: string;
  title: string;
  lead?: string;
  /** Mniejszy tytuł — sekcje pomocnicze (np. „Pozostałe projekty"). */
  compact?: boolean;
}>();
</script>

<style lang="scss" scoped>
.heading {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.heading--compact {
  gap: 0.75rem;

  .heading__title {
    font-size: clamp(1.75rem, 1.3rem + 1.2vw, 2.5rem);
    letter-spacing: 0;
  }
}

.heading__eyebrow {
  color: var(--color-accent-text);
  font-size: 1rem;
  font-weight: 500;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.heading__title {
  font-size: clamp(2rem, 1.4rem + 1.6vw, 3rem);
  font-weight: 700;
  line-height: 1.2;
  letter-spacing: -0.01em;
}

.heading__lead {
  color: var(--color-text-muted);
  font-size: clamp(1.0625rem, 0.95rem + 0.4vw, 1.25rem);
  line-height: 1.5;
}
</style>
