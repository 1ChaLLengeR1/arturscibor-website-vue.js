<template>
  <router-link class="logo" :to="{ name: 'pass' }" :aria-label="t('nav.homeLabel')" @click="scrollToTop">
    <span class="logo__accent">A</span>Ś
  </router-link>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";
import { useRoute } from "vue-router";

const { t } = useI18n();
const route = useRoute();

// Na stronie głównej bez kotwicy router nie ma dokąd nawigować — wracamy na górę sami.
// (Z kotwicą płynny powrót robi `scrollBehavior` routera.)
function scrollToTop(): void {
  if (route.path === "/" && !route.hash) window.scrollTo({ top: 0, behavior: "smooth" });
}
</script>

<style lang="scss" scoped>
.logo {
  color: var(--color-text);
  font-family: var(--font-sans);
  font-size: 2.75rem;
  font-weight: 900;
  line-height: 1.18;
  letter-spacing: -0.64px;
  white-space: nowrap;
  border-radius: 6px;

  &:focus-visible {
    outline: 2px solid var(--color-primary);
    outline-offset: 4px;
  }

  @media (max-width: 1199px) {
    font-size: 1.75rem;
    letter-spacing: 0;
  }
}

.logo__accent {
  color: var(--color-primary);
}
</style>
