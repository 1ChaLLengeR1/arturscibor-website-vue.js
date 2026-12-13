<template>
  <span class="thumb" :class="`thumb--${shape}`">
    <img v-if="src" :src="src" alt="" loading="lazy" />
  </span>
</template>

<script setup lang="ts">
/**
 * Figma: „Miniatura". Kadr zdjęcia w listach i wierszach plików panelu: poziomy 72 × 44 px
 * (`wide`, okładka projektu) albo pionowy 48 × 60 px (`portrait`, zdjęcie profilowe).
 * Bez `src` zostaje pusty kafel.
 */
withDefaults(defineProps<{ src?: string | null; shape?: "wide" | "portrait" }>(), {
  shape: "wide",
});
</script>

<style lang="scss" scoped>
.thumb {
  display: block;
  flex-shrink: 0;
  overflow: hidden;
  background: var(--color-surface);
  border-radius: 8px;

  &--wide {
    width: 4.5rem;
    height: 2.75rem;
  }

  &--portrait {
    width: 3rem;
    height: 3.75rem;
  }

  img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
}
</style>
