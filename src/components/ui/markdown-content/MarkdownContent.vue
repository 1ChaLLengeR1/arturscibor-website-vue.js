<template>
  <div class="markdown" v-html="html"></div>
</template>

<script setup lang="ts">
/**
 * Treść z markdownu w stylu nowego designu. Dostaje gotowy, oczyszczony HTML
 * z `renderMarkdown` (utils/markdown.ts) — sam niczego nie parsuje.
 * Nagłówki (`#`…`######`) renderują się jako etykiety grup (np. BACKEND).
 */
defineProps<{ html: string }>();
</script>

<style lang="scss" scoped>
.markdown {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  color: var(--color-text);
  font-size: 1.0625rem;
  line-height: 1.6;
  overflow-wrap: anywhere;

  :deep(p) {
    font-size: 1.125rem;
  }

  :deep(h1),
  :deep(h2),
  :deep(h3),
  :deep(h4),
  :deep(h5),
  :deep(h6) {
    margin-top: 0.875rem;
    color: var(--color-accent-text);
    font-size: 0.8125rem;
    font-weight: 500;
    line-height: 1.2;
    letter-spacing: 0.12em;
    text-transform: uppercase;
  }

  :deep(ul),
  :deep(ol) {
    padding-left: 1.6rem;
  }

  // Jawnie: lista zagnieżdżona w innej liście dostałaby od przeglądarki puste kółka.
  :deep(ul) {
    list-style: disc;
  }

  :deep(li + li) {
    margin-top: 0;
  }

  :deep(strong) {
    font-weight: 700;
  }

  :deep(a) {
    color: var(--color-accent-text);
    text-decoration: underline;
    text-underline-offset: 0.15em;

    &:focus-visible {
      outline: 2px solid var(--color-primary);
      outline-offset: 2px;
      border-radius: 2px;
    }
  }

  :deep(code) {
    padding: 0.1em 0.35em;
    background: var(--color-surface);
    border-radius: 4px;
    font-size: 0.9em;
  }
}
</style>
