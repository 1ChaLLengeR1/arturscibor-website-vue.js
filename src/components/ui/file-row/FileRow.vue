<template>
  <div class="file-row">
    <slot name="thumb" />
    <p class="file-row__text">
      <span class="file-row__name">{{ name }}</span>
      <span v-if="meta" class="file-row__meta">{{ meta }}</span>
    </p>
    <slot name="actions" />
  </div>
</template>

<script setup lang="ts">
/**
 * Figma: „Wgrany plik". Wiersz pod strefą upuszczania: miniatura (slot `thumb`), nazwa pliku,
 * linia informacji i akcje (slot `actions`).
 */
defineProps<{ name: string; meta?: string }>();
</script>

<style lang="scss" scoped>
.file-row {
  display: flex;
  align-items: center;
  gap: 0.875rem;
  padding: 0.625rem 0.875rem;
  border: 1px solid var(--color-border);
  border-radius: 12px;
}

.file-row__text {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 0.125rem;
  min-width: 0;
}

.file-row__name,
.file-row__meta {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.file-row__name {
  font-size: 0.9375rem;
  font-weight: 500;
}

.file-row__meta {
  color: var(--color-text-muted);
  font-size: 0.8125rem;
}
</style>
