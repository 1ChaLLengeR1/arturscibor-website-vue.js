<template>
  <span class="thumb">
    <img v-if="src" :src="src" alt="" loading="lazy" />
  </span>
</template>

<script setup lang="ts">
/** Figma: „Miniatura". Kadr zdjęcia projektu 72 × 44 px; bez `src` zostaje pusty kafel. */
defineProps<{ src?: string | null }>();
</script>

<style lang="scss" scoped>
.thumb {
  display: block;
  flex-shrink: 0;
  width: 4.5rem;
  height: 2.75rem;
  overflow: hidden;
  background: var(--color-surface);
  border-radius: 8px;

  img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
}
</style>
