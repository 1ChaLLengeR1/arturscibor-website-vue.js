<template>
  <article class="tile">
    <header class="tile__top">
      <h2 class="tile__label">{{ label }}</h2>
      <span class="tile__icon"><AppIcon :name="icon" :size="16" /></span>
    </header>
    <p class="tile__value">{{ value ?? "–" }}</p>
    <p class="tile__caption">{{ caption }}</p>
  </article>
</template>

<script setup lang="ts">
import AppIcon from "@/components/ui/app-icon/AppIcon.vue";
import type { IconName } from "@/components/ui/app-icon/icons";

/** Figma: „Kafel / …". `value` równe `null` = dane jeszcze się ładują. */
defineProps<{
  label: string;
  icon: IconName;
  value: number | null;
  caption?: string;
}>();
</script>

<style lang="scss" scoped>
.tile {
  display: flex;
  flex-direction: column;
  gap: 0.875rem;
  min-width: 0;
  padding: 1.375rem 1.5rem;
  background: var(--color-page);
  border: 1px solid var(--color-border);
  border-radius: 16px;
}

.tile__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}

.tile__label {
  color: var(--color-text-muted);
  font-size: 0.75rem;
  font-weight: 500;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.tile__icon {
  display: grid;
  flex-shrink: 0;
  place-items: center;
  width: 2.25rem;
  height: 2.25rem;
  color: var(--color-primary);
  background: var(--color-primary-tint);
  border-radius: 10px;
}

.tile__value {
  font-size: 2.5rem;
  font-weight: 700;
  line-height: 1.2;
}

// Pusty podpis trzyma wysokość — kafle w rzędzie są równe.
.tile__caption {
  min-height: 1.2em;
  color: var(--color-text-muted);
  font-size: 0.875rem;
  line-height: 1.2;
}
</style>
