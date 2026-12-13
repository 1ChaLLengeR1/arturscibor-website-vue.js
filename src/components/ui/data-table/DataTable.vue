<template>
  <div
    class="table"
    role="table"
    :aria-label="label"
    :aria-busy="busy"
    :style="{ '--table-columns': columns }"
  >
    <DataRow v-if="$slots.head" head>
      <slot name="head" />
    </DataRow>
    <slot />
    <p v-if="empty" class="table__empty">{{ empty }}</p>
  </div>
</template>

<script setup lang="ts">
import DataRow from "./DataRow.vue";

/**
 * Tabela panelu: nagłówki kolumn (slot `head`) i wiersze `DataRow` w siatce o wspólnych
 * kolumnach. Na wąskiej karcie wiersze zamieniają się w kafelki, a nagłówki znikają.
 *
 * Komórki to zwykłe elementy z `role="cell"` (w nagłówku `role="columnheader"`), opisane
 * atrybutami: `data-cell="main"` — pierwsza kolumna (miniatura + nazwa), `data-cell="actions"` —
 * przyciski po prawej, `data-label="…"` — podpis pokazywany w kafelku przed wartością,
 * `data-empty` — pusta wartość („—"), w kafelku ukrywana.
 */
withDefaults(
  defineProps<{
    /** Nazwa tabeli dla czytników ekranu. */
    label: string;
    /** Szerokości kolumn — wartość `grid-template-columns`. */
    columns: string;
    /** Tekst pokazywany pod nagłówkami, gdy nie ma wierszy. */
    empty?: string;
    /** Trwa pobieranie nowych wierszy — obecne są przygaszone. */
    busy?: boolean;
  }>(),
  { busy: false }
);
</script>

<style lang="scss" scoped>
.table {
  container-type: inline-size;
}

.table[aria-busy="true"] :deep(.row:not(.row--head)) {
  opacity: 0.55;
}

.table__empty {
  padding: 1.5rem var(--card-gutter);
  color: var(--color-text-muted);
  border-top: 1px solid var(--color-border);
}
</style>
