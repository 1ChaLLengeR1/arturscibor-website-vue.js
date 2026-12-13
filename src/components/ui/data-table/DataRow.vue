<template>
  <div
    class="row"
    :class="{ 'row--head': head, 'row--selected': selected }"
    role="row"
    :aria-current="selected ? 'true' : undefined"
  >
    <slot />
  </div>
</template>

<script setup lang="ts">
/** Wiersz `DataTable`. `selected` wyróżnia wiersz otwarty w formularzu. Opis komórek — w `DataTable`. */
withDefaults(defineProps<{ head?: boolean; selected?: boolean }>(), {
  head: false,
  selected: false,
});
</script>

<style lang="scss" scoped>
.row {
  display: grid;
  grid-template-columns: var(--table-columns);
  align-items: center;
  gap: 1rem;
  padding: 0.875rem var(--card-gutter);
  font-size: 0.9375rem;
  border-top: 1px solid var(--color-border);
  transition:
    background-color 0.15s,
    opacity 0.15s;

  &--head {
    padding-block: 0.75rem;
    color: var(--color-text-muted);
    background: var(--color-section-alt);
    font-size: 0.75rem;
    font-weight: 500;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    border-top: 0;
  }

  &--selected {
    background: var(--color-primary-tint);
  }
}

:slotted(*) {
  min-width: 0;
}

:slotted([data-cell="main"]) {
  display: flex;
  align-items: center;
  gap: 0.875rem;
  font-size: 1rem;
  font-weight: 500;
}

:slotted([data-cell="actions"]) {
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
}

:slotted([data-empty]) {
  color: var(--color-text-faint);
}

// Wąska karta: każdy wiersz to kafelek — główna komórka w pierwszej linii, pod nią dane i akcje.
@container (max-width: 58rem) {
  .row {
    display: flex;
    flex-wrap: wrap;
    gap: 0.625rem 1rem;
    padding-block: 1rem;

    &--head {
      display: none;
    }
  }

  :slotted([data-cell="main"]) {
    flex: 1 1 100%;
  }

  // Pusta wartość bez nagłówka kolumny tylko zaśmieca kafelek.
  :slotted([data-empty]) {
    display: none;
  }

  // Sama liczba albo „Tak" nic nie mówią bez nagłówka kolumny.
  :slotted([data-label])::before {
    color: var(--color-text-muted);
    content: attr(data-label) ": ";
  }

  :slotted([data-cell="actions"]) {
    margin-left: auto;
  }
}
</style>
