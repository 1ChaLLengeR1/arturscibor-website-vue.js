<template>
  <span class="dots" role="img" :aria-label="label" :style="{ '--level': level }">
    <span class="dots__filled"></span>
  </span>
</template>

<script setup lang="ts">
/**
 * Figma: „Poziom n/5". Pięć kropek, z których `level` pierwszych jest wypełnionych.
 * Kształt kropek pochodzi z pliku SVG z Figmy (maska), kolory z tokenów.
 */
defineProps<{
  /** 0–5. */
  level: number;
  /** Opis poziomu dla czytników ekranu. */
  label: string;
}>();
</script>

<style lang="scss" scoped>
$mask: url("@/assets/tools/level-dots.svg") left center / 65px 9px no-repeat;

.dots {
  position: relative;
  display: inline-block;
  flex-shrink: 0;
  width: 65px;
  height: 9px;
  background: var(--color-surface);
  mask: $mask;
}

// Kropka 9 px + odstęp 5 px: n wypełnionych kropek kończy się na 14n − 5 px.
.dots__filled {
  position: absolute;
  inset: 0 auto 0 0;
  width: calc(var(--level) * 14px - 5px);
  background: var(--color-primary);
}
</style>
