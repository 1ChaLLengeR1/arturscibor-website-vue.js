<template>
  <component
    :is="href ? 'a' : 'button'"
    class="link"
    v-bind="href ? { href, target: '_blank', rel: 'noopener noreferrer' } : { type: 'button' }"
  >
    <span class="link__icon"><AppIcon :name="icon" :size="22" /></span>
    <span class="link__text">
      <span class="link__title">
        {{ title }}
        <AppIcon v-if="href" name="arrow-up-right" :size="16" />
      </span>
      <span class="link__caption">{{ caption }}</span>
    </span>
  </component>
</template>

<script setup lang="ts">
import AppIcon from "@/components/ui/app-icon/AppIcon.vue";
import type { IconName } from "@/components/ui/app-icon/icons";

/** Figma: „Link / …" w sekcji Kontakt. Z `href` jest linkiem zewnętrznym, bez — przyciskiem. */
defineProps<{
  icon: IconName;
  title: string;
  caption: string;
  href?: string;
}>();
</script>

<style lang="scss" scoped>
.link {
  display: flex;
  align-items: center;
  gap: 1rem;
  min-width: 0;
  padding-block: 0.625rem;
  color: var(--color-text);
  background: transparent;
  font: inherit;
  text-align: left;
  border-radius: 12px;
  cursor: pointer;

  &:hover .link__title {
    color: var(--color-accent-text);
  }

  &:hover .link__icon {
    color: var(--color-on-primary);
    background: var(--color-primary);
  }

  &:focus-visible {
    outline: 2px solid var(--color-primary);
    outline-offset: 4px;
  }
}

.link__icon {
  display: grid;
  flex-shrink: 0;
  place-items: center;
  width: 3rem;
  height: 3rem;
  color: var(--color-primary);
  background: var(--color-primary-tint);
  border-radius: 50%;
  transition: color 0.15s, background-color 0.15s;
}

.link__text {
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
  min-width: 0;
}

.link__title {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 1.125rem;
  font-weight: 500;
  line-height: 1.2;
  transition: color 0.15s;
}

.link__caption {
  color: var(--color-text-muted);
  font-size: 0.875rem;
  overflow-wrap: anywhere;
}
</style>
