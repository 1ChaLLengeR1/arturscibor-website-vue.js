<template>
  <header class="header" :class="{ 'header--open': menuOpen }">
    <div class="header__bar">
      <div class="header__side">
        <SiteLogo />
      </div>

      <nav class="header__nav" :aria-label="t('nav.main')">
        <router-link
          v-for="link in SITE_NAV_LINKS"
          :key="link.labelKey"
          class="header__link"
          :class="{ 'header__link--accent': link.accent, 'header__link--active': isActive(link) }"
          :to="{ name: link.routeName, hash: link.hash }"
          active-class=""
          exact-active-class=""
          :aria-current="isActive(link) ? 'location' : undefined"
          @click="onLinkClick(link)"
        >
          {{ t(link.labelKey) }}
        </router-link>
      </nav>

      <div class="header__side header__side--end">
        <div class="header__tools">
          <LanguageSwitch />
          <ThemeSwitch />
        </div>
        <button
          type="button"
          class="header__menu"
          aria-controls="site-menu"
          :aria-expanded="menuOpen"
          :aria-label="t(menuOpen ? 'nav.menuClose' : 'nav.menuOpen')"
          @click="menuOpen = !menuOpen"
        >
          <span class="header__menu-icon" aria-hidden="true"></span>
        </button>
      </div>
    </div>

    <!-- Menu dla wąskich ekranów: te same linki i przełączniki, rozwijane pod paskiem. -->
    <div v-show="menuOpen" id="site-menu" class="header__panel">
      <nav class="header__panel-nav" :aria-label="t('nav.main')">
        <router-link
          v-for="link in SITE_NAV_LINKS"
          :key="link.labelKey"
          class="header__link header__link--panel"
          :class="{ 'header__link--accent': link.accent, 'header__link--active': isActive(link) }"
          :to="{ name: link.routeName, hash: link.hash }"
          active-class=""
          exact-active-class=""
          :aria-current="isActive(link) ? 'location' : undefined"
          @click="onLinkClick(link)"
        >
          {{ t(link.labelKey) }}
        </router-link>
      </nav>
      <div class="header__panel-tools">
        <LanguageSwitch />
        <ThemeSwitch />
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useRoute } from "vue-router";
import { useStore } from "vuex";
import LanguageSwitch from "../language-switch/LanguageSwitch.vue";
import SiteLogo from "../site-logo/SiteLogo.vue";
import ThemeSwitch from "../theme-switch/ThemeSwitch.vue";
import { HOME_ROUTE, SITE_NAV_LINKS, type SiteNavLink } from "./nav-links";

const { t } = useI18n();
const route = useRoute();
const store = useStore();
const menuOpen = ref(false);

// Po przejściu na inną podstronę menu się zamyka.
watch(
  () => route.fullPath,
  () => {
    menuOpen.value = false;
  }
);

const onHome = computed(() => route.name === HOME_ROUTE || route.name === "home");

// Linki do sekcji strony głównej wskazują tę samą trasę, więc o stanie aktywnym decyduje
// sekcja widoczna na ekranie (views/home/_lib/use-section-spy.ts), a nie klasy routera.
function isActive(link: SiteNavLink): boolean {
  if (link.hash) return onHome.value && store.getters["util/activeSection"] === link.hash;
  return route.name === link.routeName;
}

// Adres już wskazuje tę sekcję (np. po ręcznym przewinięciu w inne miejsce) — router
// nie wykona nawigacji, więc przewijamy sami.
function onLinkClick(link: SiteNavLink): void {
  menuOpen.value = false;
  if (link.hash && onHome.value && route.hash === link.hash) {
    document.querySelector(link.hash)?.scrollIntoView({ behavior: "smooth" });
  }
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key === "Escape") menuOpen.value = false;
}

onMounted(() => window.addEventListener("keydown", onKeydown));
onBeforeUnmount(() => window.removeEventListener("keydown", onKeydown));
</script>

<style lang="scss" scoped>
// Poniżej tej szerokości nawigacja chowa się do rozwijanego menu (tokens.scss: --header-height).
$mobile: 1199px;

.header {
  position: sticky;
  top: 0;
  z-index: 100;
  color: var(--color-text);
  background: var(--color-page);
  border-bottom: 1px solid var(--color-border);
  font-family: var(--font-sans);
}

.header__bar {
  display: flex;
  align-items: center;
  gap: 2rem;
  height: var(--header-height);
  padding-inline: var(--header-gutter);
}

.header__side {
  display: flex;
  flex: 1 0 0;
  align-items: center;
  min-width: 0;

  &--end {
    justify-content: flex-end;
  }
}

.header__nav {
  display: flex;
  align-items: center;
  gap: 2.25rem;

  @media (max-width: $mobile) {
    display: none;
  }
}

.header__link {
  position: relative;
  padding-bottom: 0.5rem;
  color: var(--color-text);
  font-size: 1.125rem;
  line-height: 1.2;
  white-space: nowrap;
  border-radius: 4px;
  transition: color 0.15s;

  // Podkreślenie stanu aktywnego (2px, odstęp 6px od tekstu).
  &::after {
    content: "";
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    height: 2px;
    background: var(--color-primary);
    border-radius: 1px;
    opacity: 0;
    transition: opacity 0.15s;
  }

  &:hover,
  &--accent,
  &--active {
    color: var(--color-accent-text);
  }

  &--active::after {
    opacity: 1;
  }

  &:focus-visible {
    outline: 2px solid var(--color-primary);
    outline-offset: 4px;
  }
}

.header__tools {
  display: flex;
  align-items: center;
  gap: 2rem;

  @media (max-width: $mobile) {
    display: none;
  }
}

.header__menu {
  display: none;
  place-items: center;
  width: 2.75rem;
  height: 2.75rem;
  margin-right: -0.5625rem;
  color: var(--color-text);
  background: transparent;
  border-radius: 10px;
  cursor: pointer;

  &:focus-visible {
    outline: 2px solid var(--color-primary);
    outline-offset: 2px;
  }

  @media (max-width: $mobile) {
    display: grid;
  }
}

// Ikona z Figmy jako maska — kształt z pliku, kolor z tokenu.
.header__menu-icon {
  width: 26px;
  height: 26px;
  background: currentColor;
  mask: url("@/assets/icons/menu.svg") 3.25px 5.417px / 19.5px 15.167px no-repeat;
}

.header__panel {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  display: none;
  flex-direction: column;
  gap: 1.5rem;
  max-height: calc(100vh - var(--header-height));
  padding: 1.25rem 1.5rem 1.5rem;
  overflow-y: auto;
  background: var(--color-page);
  border-bottom: 1px solid var(--color-border);
  box-shadow: var(--shadow-card);

  @media (max-width: $mobile) {
    display: flex;
  }
}

.header__panel-nav {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.25rem;
}

.header__link--panel {
  padding: 0.625rem 0;
  font-size: 1.25rem;

  &::after {
    bottom: 0.25rem;
  }
}

.header__panel-tools {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: 1.25rem;
  border-top: 1px solid var(--color-border);
}
</style>
