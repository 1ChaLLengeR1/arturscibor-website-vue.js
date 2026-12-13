<template>
  <section class="card">
    <header class="card__header">
      <div class="card__heading">
        <div class="card__title-row">
          <h2 class="card__title">{{ title }}</h2>
          <slot name="badge" />
        </div>
        <p v-if="subtitle" class="card__subtitle">{{ subtitle }}</p>
      </div>
      <slot name="aside" />
    </header>
    <slot />
    <footer v-if="$slots.footer" class="card__footer">
      <slot name="footer" />
    </footer>
  </section>
</template>

<script setup lang="ts">
/**
 * Karta panelu: ramka z nagłówkiem i dowolną treścią. Nagłówek to tytuł (z opcjonalnym
 * podtytułem i znacznikiem tuż za tytułem — slot `badge`) oraz slot `aside` po prawej.
 * Slot `footer` dodaje pasek akcji na dole. Treść sama ustawia swoje odstępy — karta mieści
 * i formularz, i tabelę od krawędzi do krawędzi.
 */
defineProps<{ title: string; subtitle?: string }>();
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

.card__heading {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  min-width: 0;
}

.card__title-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem 0.875rem;
}

.card__title {
  font-size: 1.375rem;
  font-weight: 700;
  line-height: 1.2;
}

.card__subtitle {
  color: var(--color-text-muted);
  font-size: 0.875rem;
}

.card__footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: 0.75rem;
  padding: 1.25rem var(--card-gutter);
  border-top: 1px solid var(--color-border);
}
</style>
