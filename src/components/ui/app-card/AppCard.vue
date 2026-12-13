<template>
  <section class="card">
    <header class="card__header">
      <h2 class="card__title">{{ title }}</h2>
      <slot name="aside" />
    </header>
    <slot />
  </section>
</template>

<script setup lang="ts">
/**
 * Karta panelu: ramka z nagłówkiem (tytuł + slot `aside` po prawej) i dowolną treścią.
 * Treść sama ustawia swoje odstępy — karta mieści i formularz, i tabelę od krawędzi do krawędzi.
 */
defineProps<{ title: string }>();
</script>

<style lang="scss" scoped>
.card {
  // Odstęp boczny wspólny dla nagłówka i treści — dzieci czytają go przez `var(--card-gutter)`.
  --card-gutter: clamp(1.25rem, 2vw, 2rem);

  min-width: 0;
  background: var(--color-page);
  border: 1px solid var(--color-border);
  border-radius: 16px;
  box-shadow: var(--shadow-card-sm);
}

.card__header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem 1rem;
  padding: 1.375rem var(--card-gutter);
  border-bottom: 1px solid var(--color-border);
}

.card__title {
  font-size: 1.375rem;
  font-weight: 700;
  line-height: 1.2;
}
</style>
