<template>
  <ul class="socials">
    <li v-for="link in SOCIAL_LINKS" :key="link.name">
      <a
        class="socials__link"
        :href="link.url"
        target="_blank"
        rel="noopener noreferrer"
        :aria-label="link.name"
        :title="link.name"
      >
        <AppIcon :name="link.icon" />
      </a>
    </li>
  </ul>
</template>

<script setup lang="ts">
import AppIcon from "@/components/ui/app-icon/AppIcon.vue";
import { SOCIAL_LINKS } from "../../_lib/social-links";
</script>

<style lang="scss" scoped>
.socials {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  list-style: none;
}

.socials__link {
  display: grid;
  place-items: center;
  width: 3rem;
  height: 3rem;
  color: var(--color-text);
  border: 1.5px solid var(--color-border);
  border-radius: 999px;
  transition: color 0.15s, border-color 0.15s;

  &:hover {
    color: var(--color-accent-text);
    border-color: var(--color-accent-text);
  }

  &:focus-visible {
    outline: 2px solid var(--color-primary);
    outline-offset: 2px;
  }
}
</style>
