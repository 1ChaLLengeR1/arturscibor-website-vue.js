<template>
  <span class="logo" :class="[`logo--${size}`, { 'logo--letter': !src && letter }]">
    <img v-if="src" :src="src" alt="" loading="lazy" />
    <template v-else-if="letter">{{ letter }}</template>
  </span>
</template>

<script setup lang="ts">
/**
 * Figma: „Logo" i „Avatar". Kafel z logotypem (narzędzia, firmy). Tło pod logotypem jest
 * białe w obu motywach — logotypy mają przezroczyste tła i ciemne elementy. Bez `src`
 * pokazuje `letter` (inicjał firmy) na tle akcentu albo zostaje pustym kaflem.
 */
withDefaults(defineProps<{ src?: string | null; letter?: string; size?: "sm" | "md" }>(), {
  size: "sm",
});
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

  &--letter {
    color: var(--color-accent-text);
    background: var(--color-primary-tint);
    font-size: 1rem;
    font-weight: 700;
    text-transform: uppercase;
    border-color: transparent;
  }

  img {
    width: var(--logo-image);
    height: var(--logo-image);
    object-fit: contain;
  }
}
</style>
