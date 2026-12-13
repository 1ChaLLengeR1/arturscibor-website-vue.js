<template>
  <span class="logo" :class="`logo--${size}`">
    <img v-if="src" :src="src" alt="" loading="lazy" />
  </span>
</template>

<script setup lang="ts">
/**
 * Figma: „Logo". Kafel z logotypem (narzędzia, firmy). Tło jest białe w obu motywach —
 * logotypy mają przezroczyste tła i ciemne elementy. Bez `src` zostaje pusty kafel.
 */
withDefaults(defineProps<{ src?: string | null; size?: "sm" | "md" }>(), { size: "sm" });
</script>

<style lang="scss" scoped>
.logo {
  display: grid;
  flex-shrink: 0;
  place-items: center;
  width: var(--logo-size);
  height: var(--logo-size);
  background: var(--color-on-cover);
  border: 1px solid var(--color-border);
  border-radius: 10px;

  &--sm {
    --logo-size: 2.5rem;
    --logo-image: 1.625rem;
  }

  &--md {
    --logo-size: 3rem;
    --logo-image: 1.875rem;
  }

  img {
    width: var(--logo-image);
    height: var(--logo-image);
    object-fit: contain;
  }
}
</style>
