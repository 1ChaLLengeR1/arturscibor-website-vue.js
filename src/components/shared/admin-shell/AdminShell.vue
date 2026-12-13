<template>
  <div class="shell" :class="{ 'shell--open': menuOpen }">
    <!-- Wąskie ekrany: pasek z logo i przyciskiem menu; sidebar wysuwa się z lewej. -->
    <div class="shell__bar">
      <span class="shell__logo"><span class="shell__logo-accent">A</span>Ś</span>
      <IconButton
        icon="menu"
        aria-controls="admin-sidebar"
        :aria-expanded="menuOpen"
        :label="t(menuOpen ? 'nav.menuClose' : 'nav.menuOpen')"
        @click="menuOpen = !menuOpen"
      />
    </div>
    <div v-if="menuOpen" class="shell__backdrop" @click="menuOpen = false"></div>

    <aside id="admin-sidebar" class="shell__sidebar">
      <div class="shell__top">
        <div class="shell__brand">
          <span class="shell__logo"><span class="shell__logo-accent">A</span>Ś</span>
          <span class="shell__brand-text">
            <strong>{{ t("admin.shell.title") }}</strong>
            <span>{{ t("admin.shell.subtitle") }}</span>
          </span>
        </div>

        <nav class="shell__nav" :aria-label="t('admin.shell.navLabel')">
          <router-link
            class="shell__item"
            :class="{ 'shell__item--active': route.name === ADMIN_DASHBOARD_LINK.routeName }"
            :to="{ name: ADMIN_DASHBOARD_LINK.routeName }"
            :aria-current="route.name === ADMIN_DASHBOARD_LINK.routeName ? 'page' : undefined"
          >
            <AppIcon :name="ADMIN_DASHBOARD_LINK.icon" :size="20" />
            <span class="shell__item-label">{{ t(ADMIN_DASHBOARD_LINK.labelKey) }}</span>
          </router-link>

          <p class="shell__group">{{ t("admin.shell.content") }}</p>

          <router-link
            v-for="link in ADMIN_CONTENT_LINKS"
            :key="link.routeName"
            class="shell__item"
            :class="{ 'shell__item--active': route.name === link.routeName }"
            :to="{ name: link.routeName }"
            :aria-current="route.name === link.routeName ? 'page' : undefined"
          >
            <AppIcon :name="link.icon" :size="20" />
            <span class="shell__item-label">{{ t(link.labelKey) }}</span>
          </router-link>
        </nav>
      </div>

      <div class="shell__footer">
        <div class="shell__user">
          <span class="shell__avatar" aria-hidden="true">{{ userName.charAt(0) }}</span>
          <span class="shell__user-text">
            <strong>{{ userName }}</strong>
            <span>{{ t(isGuest ? "admin.shell.readOnly" : "admin.shell.fullAccess") }}</span>
          </span>
        </div>
        <router-link class="shell__item" :to="{ name: 'pass' }">
          <AppIcon name="back" />
          <span class="shell__item-label">{{ t("admin.shell.backToSite") }}</span>
        </router-link>
        <button type="button" class="shell__item" @click="logout">
          <AppIcon name="logout" />
          <span class="shell__item-label">{{ t("admin.shell.logout") }}</span>
        </button>
      </div>
    </aside>

    <div class="shell__content">
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useRoute, useRouter } from "vue-router";
import { useStore } from "vuex";
import AppIcon from "@/components/ui/app-icon/AppIcon.vue";
import IconButton from "@/components/ui/icon-button/IconButton.vue";
import { ADMIN_CONTENT_LINKS, ADMIN_DASHBOARD_LINK } from "./admin-nav";

/** Figma: „Panel / Sidebar". Szkielet wszystkich tras panelu — boczna nawigacja i miejsce na widok. */
const { t } = useI18n();
const route = useRoute();
const router = useRouter();
const store = useStore();

const menuOpen = ref(false);
watch(
  () => route.fullPath,
  () => {
    menuOpen.value = false;
  }
);

const isGuest = computed<boolean>(() => store.getters["auth/isGuest"]);
const userName = computed(() => t(isGuest.value ? "admin.shell.guest" : "admin.shell.admin"));

function logout(): void {
  store.dispatch("auth/apiLogout");
  router.push({ name: "signin" });
}
</script>

<style lang="scss" scoped>
// Poniżej tej szerokości sidebar chowa się i wysuwa po kliknięciu menu.
$drawer: 1099px;

.shell {
  display: flex;
  align-items: flex-start;
  min-height: 100vh;
  color: var(--color-text);
  background: var(--color-page);
  font-family: var(--font-sans);
}

.shell__sidebar {
  position: sticky;
  top: 0;
  display: flex;
  flex: 0 0 18.75rem;
  flex-direction: column;
  justify-content: space-between;
  gap: 2rem;
  height: 100vh;
  padding: 2rem 1.5rem 1.75rem;
  overflow-y: auto;
  background: var(--color-section-alt);
  border-right: 1px solid var(--color-border);
}

.shell__top {
  display: flex;
  flex-direction: column;
  gap: 2.25rem;
}

.shell__brand {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding-left: 0.75rem;
}

.shell__logo {
  font-size: 1.875rem;
  font-weight: 900;
  line-height: 1.2;
}

.shell__logo-accent {
  color: var(--color-primary);
}

.shell__brand-text,
.shell__user-text {
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
  min-width: 0;

  span {
    color: var(--color-text-muted);
    font-size: 0.8125rem;
  }
}

.shell__brand-text strong {
  font-size: 1rem;
  font-weight: 700;
}

.shell__nav {
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
}

.shell__group {
  padding: 1.125rem 0 0.375rem 0.875rem;
  color: var(--color-text-muted);
  font-size: 0.8125rem;
  font-weight: 500;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.shell__item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  width: 100%;
  padding: 0.8125rem 0.875rem;
  color: var(--color-text);
  background: transparent;
  font: inherit;
  font-size: 1rem;
  text-align: left;
  border-radius: 10px;
  cursor: pointer;
  transition: background-color 0.15s, color 0.15s;

  &:hover {
    background: color-mix(in srgb, var(--color-text) 6%, transparent);
  }

  &:focus-visible {
    outline: 2px solid var(--color-primary);
    outline-offset: 2px;
  }

  &--active,
  &--active:hover {
    color: var(--color-accent-text);
    background: var(--color-primary-tint);
    font-weight: 500;

    // Kropka przy aktywnej pozycji.
    &::after {
      content: "";
      flex-shrink: 0;
      width: 6px;
      height: 6px;
      background: var(--color-primary);
      border-radius: 50%;
    }
  }
}

.shell__item-label {
  flex: 1;
  min-width: 0;
}

.shell__footer {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  padding-top: 1.25rem;
  border-top: 1px solid var(--color-border);
}

// W ciemnym motywie obramowanie ma kolor tła sidebara — linia stopki musi być widoczna.
:root:not([data-theme="light"]) .shell__footer {
  border-top-color: color-mix(in srgb, var(--color-text) 12%, transparent);
}

.shell__user {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0 0 0.75rem 0.5rem;
}

.shell__avatar {
  display: grid;
  flex-shrink: 0;
  place-items: center;
  width: 2.5rem;
  height: 2.5rem;
  color: var(--color-accent-text);
  background: var(--color-primary-tint);
  font-weight: 700;
  border-radius: 50%;
}

.shell__user-text strong {
  font-size: 0.9375rem;
  font-weight: 500;
}

.shell__content {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
  min-height: 100vh;
}

.shell__bar,
.shell__backdrop {
  display: none;
}

@media (max-width: $drawer) {
  .shell {
    flex-direction: column;
    align-items: stretch;
  }

  .shell__bar {
    position: sticky;
    top: 0;
    z-index: 90;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0.5rem 1.25rem;
    background: var(--color-page);
    border-bottom: 1px solid var(--color-border);
  }

  .shell__sidebar {
    position: fixed;
    inset: 0 auto 0 0;
    z-index: 110;
    width: min(18.75rem, 86vw);
    transform: translateX(-100%);
    transition: transform 0.25s ease;
  }

  .shell--open .shell__sidebar {
    transform: none;
  }

  .shell__backdrop {
    position: fixed;
    inset: 0;
    z-index: 100;
    display: block;
    background: var(--color-backdrop);
  }

  .shell__content {
    min-height: 0;
  }
}
</style>
